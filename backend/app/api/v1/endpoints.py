import uuid
from typing import Dict, Any, Optional, List
from fastapi import APIRouter, HTTPException, Depends, Query, Response
from pydantic import BaseModel, Field

from app.core.simulator import simulation_engine
from app.models.schemas import Order, OrderType, OrderStatus, WeatherCondition, NodeState
from app.db.repository import db_repo
from app.telemetry.ml_forecaster import ml_forecaster
from app.telemetry.solcast_client import solcast_client
from app.telemetry.ausgrid_loader import ausgrid_loader
from app.market.social_welfare_optimizer import social_welfare_optimizer
from app.grid.three_phase_power_flow import three_phase_solver
from app.telemetry.dlms_gateway import dlms_decoder, MeterPayload
from app.core.auth import (
    UserAuthSchema, 
    TokenResponse, 
    hash_password, 
    verify_password, 
    create_access_token, 
    get_current_user,
    require_role
)
from app.core.observability import metrics_collector


router = APIRouter()


# In-memory auth user store
USER_DB = {
    "prosumer_sharma": {
        "id": "usr_1",
        "username": "prosumer_sharma",
        "hashed_password": hash_password("surya123"),
        "role": "prosumer",
        "associated_node_id": "node_1"
    },
    "discom_operator": {
        "id": "usr_2",
        "username": "discom_operator",
        "hashed_password": hash_password("operator123"),
        "role": "operator",
        "associated_node_id": None
    }
}


# --- STRICT PYDANTIC INPUT MODELS ---

class PlaceOrderInput(BaseModel):
    node_id: str = Field(..., min_length=1, max_length=50, pattern=r"^node_\d+$")
    order_type: str = Field(..., pattern=r"^(bid|ask)$")
    quantity_kwh: float = Field(..., gt=0.05, le=100.0)
    price_inr_per_kwh: float = Field(..., gt=0.50, le=25.00)


class UpdateNodeConfigInput(BaseModel):
    solar_capacity_kw: Optional[float] = Field(None, ge=0.0, le=50.0)
    base_load_kw: Optional[float] = Field(None, ge=0.1, le=50.0)
    battery_capacity_kwh: Optional[float] = Field(None, ge=0.0, le=100.0)
    auto_trade_enabled: Optional[bool] = None
    target_buy_max_price: Optional[float] = Field(None, ge=1.0, le=15.0)
    target_sell_min_price: Optional[float] = Field(None, ge=1.0, le=15.0)


# --- HEALTH & OBSERVABILITY ENDPOINTS ---

@router.get("/healthz", tags=["Observability"])
async def health_check():
    return {
        "status": "healthy",
        "service": "AetherGrid Microgrid AC-OPF Engine",
        "version": "2.0.0"
    }


@router.get("/ready", tags=["Observability"])
async def readiness_check():
    return {
        "status": "ready",
        "is_simulator_running": simulation_engine.is_running,
        "nodes_loaded": len(simulation_engine.nodes),
        "db_status": "connected",
        "ausgrid_csv_loaded": ausgrid_loader.is_loaded
    }


@router.get("/metrics", tags=["Observability"])
async def get_metrics():
    state_dict = simulation_engine.get_full_state_dict()
    metrics_text = metrics_collector.get_prometheus_metrics(state_dict)
    return Response(content=metrics_text, media_type="text/plain")


# --- AUTHENTICATION & RBAC ---

@router.post("/auth/login", response_model=TokenResponse, tags=["Security"])
async def login(credentials: UserAuthSchema):
    user = USER_DB.get(credentials.username)
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_access_token({
        "sub": user["username"],
        "role": user["role"],
        "associated_node_id": user["associated_node_id"]
    })

    return TokenResponse(
        access_token=token,
        role=user["role"],
        username=user["username"],
        associated_node_id=user["associated_node_id"]
    )


@router.post("/auth/register", response_model=TokenResponse, tags=["Security"])
async def register(user_data: UserAuthSchema):
    if user_data.username in USER_DB:
        raise HTTPException(status_code=400, detail="Username already exists")

    new_user = {
        "id": f"usr_{uuid.uuid4().hex[:6]}",
        "username": user_data.username,
        "hashed_password": hash_password(user_data.password),
        "role": user_data.role,
        "associated_node_id": user_data.associated_node_id or "node_1"
    }
    USER_DB[user_data.username] = new_user

    token = create_access_token({
        "sub": new_user["username"],
        "role": new_user["role"],
        "associated_node_id": new_user["associated_node_id"]
    })

    return TokenResponse(
        access_token=token,
        role=new_user["role"],
        username=new_user["username"],
        associated_node_id=new_user["associated_node_id"]
    )


@router.get("/auth/me", tags=["Security"])
async def get_my_profile(current_user: Dict[str, Any] = Depends(get_current_user)):
    return current_user


# --- CORE SIMULATION & PLAYBACK CONTROLS ---

@router.get("/state", tags=["Simulation"])
async def get_state() -> Dict[str, Any]:
    return simulation_engine.get_full_state_dict()


@router.post("/control/play", tags=["Simulation"])
async def play_simulation():
    simulation_engine.set_running(True)
    return {"status": "success", "is_running": True}


@router.post("/control/pause", tags=["Simulation"])
async def pause_simulation():
    simulation_engine.set_running(False)
    return {"status": "success", "is_running": False}


@router.post("/control/step", tags=["Simulation"])
async def step_simulation():
    await simulation_engine.step()
    return simulation_engine.get_full_state_dict()


@router.post("/control/reset", tags=["Simulation"])
async def reset_simulation():
    simulation_engine.reset()
    await simulation_engine.step()
    return {"status": "success", "message": "Simulation reset successfully"}


@router.post("/control/speed", tags=["Simulation"])
async def set_speed(multiplier: int = Query(..., ge=1, le=60)):
    simulation_engine.set_speed(multiplier)
    return {"status": "success", "sim_speed_multiplier": simulation_engine.sim_speed_multiplier}


@router.post("/control/weather", tags=["Simulation"])
async def set_weather(weather: WeatherCondition):
    simulation_engine.set_weather(weather)
    return {"status": "success", "weather": simulation_engine.weather}


# --- DATA SOURCE SELECTOR (REAL CSV vs SATELLITE vs SYNTHETIC) ---

@router.post("/telemetry/source", tags=["Telemetry"])
async def set_telemetry_source(source: str = Query(..., pattern=r"^(ausgrid_real_csv|solcast_satellite|ashrae_model)$")):
    simulation_engine.profile_generator.set_source(source)
    await simulation_engine.step()
    return {
        "status": "success",
        "active_telemetry_source": simulation_engine.profile_generator.telemetry_source,
        "is_ausgrid_loaded": ausgrid_loader.is_loaded
    }


# --- NODE CONFIGURATION & TOPOLOGY EXTENSION ---

@router.post("/nodes/{node_id}/toggle-auto", tags=["Topology"])
async def toggle_node_auto(node_id: str):
    for node in simulation_engine.nodes:
        if node.id == node_id:
            node.auto_trade_enabled = not node.auto_trade_enabled
            return {"status": "success", "node_id": node_id, "auto_trade_enabled": node.auto_trade_enabled}
    raise HTTPException(status_code=404, detail="Node not found")


@router.patch("/topology/nodes/{node_id}", tags=["Topology"])
async def update_node_topology(node_id: str, patch: UpdateNodeConfigInput):
    target_node = next((n for n in simulation_engine.nodes if n.id == node_id), None)
    if not target_node:
        raise HTTPException(status_code=404, detail="Node not found")

    if patch.solar_capacity_kw is not None:
        target_node.solar_capacity_kw = patch.solar_capacity_kw
    if patch.base_load_kw is not None:
        target_node.base_load_kw = patch.base_load_kw
    if patch.battery_capacity_kwh is not None:
        target_node.battery_capacity_kwh = patch.battery_capacity_kwh
    if patch.auto_trade_enabled is not None:
        target_node.auto_trade_enabled = patch.auto_trade_enabled
    if patch.target_buy_max_price is not None:
        target_node.target_buy_max_price = patch.target_buy_max_price
    if patch.target_sell_min_price is not None:
        target_node.target_sell_min_price = patch.target_sell_min_price

    return {"status": "success", "node": target_node.model_dump()}


@router.post("/simulation/scenario/{scenario_name}", tags=["Simulation"])
async def trigger_scenario_preset(scenario_name: str):
    name = scenario_name.lower()
    if name == "duck_curve":
        simulation_engine.weather = WeatherCondition.SUNNY
        simulation_engine.sim_hour = 12
        simulation_engine.sim_minute = 0
        for n in simulation_engine.nodes:
            n.current_solar_kw = round(n.solar_capacity_kw * 0.95, 2)
            n.current_load_kw = round(n.base_load_kw * 0.60, 2)
    elif name == "cloudburst":
        simulation_engine.weather = WeatherCondition.RAINY
        for n in simulation_engine.nodes:
            n.current_solar_kw = round(n.solar_capacity_kw * 0.10, 2)
    elif name == "ev_surge":
        ev_node = next((n for n in simulation_engine.nodes if n.id == "node_10"), None)
        if ev_node:
            ev_node.current_load_kw = 14.8
    elif name == "normal":
        simulation_engine.weather = WeatherCondition.SUNNY
    else:
        raise HTTPException(status_code=400, detail=f"Unknown scenario: {scenario_name}")

    await simulation_engine.step()
    return {"status": "scenario_applied", "scenario": scenario_name, "state": simulation_engine.get_full_state_dict()}


# --- ORDERS & MARKET CLEARING ---

@router.post("/orders/place", tags=["Market"])
async def place_manual_order(payload: PlaceOrderInput):
    target_node = next((n for n in simulation_engine.nodes if n.id == payload.node_id), None)
    if not target_node:
        raise HTTPException(status_code=404, detail="Node not found")

    order = Order(
        id=f"ORD-MANUAL-{uuid.uuid4().hex[:6].upper()}",
        node_id=target_node.id,
        node_name=target_node.name,
        order_type=OrderType(payload.order_type),
        quantity_kwh=round(payload.quantity_kwh, 3),
        remaining_kwh=round(payload.quantity_kwh, 3),
        price_inr_per_kwh=round(payload.price_inr_per_kwh, 2),
        created_at_sim_time=simulation_engine.format_sim_time(),
        status=OrderStatus.OPEN
    )

    simulation_engine.order_book.add_order(order)
    return {"status": "success", "order": order.model_dump()}


@router.post("/market/clear-social-welfare", tags=["Market"])
async def clear_social_welfare_auction():
    trades, welfare = social_welfare_optimizer.clear_periodic_call_auction(
        simulation_engine.order_book.bids,
        simulation_engine.order_book.asks,
        simulation_engine.nodes,
        simulation_engine.format_sim_time()
    )
    return {
        "status": "success",
        "cleared_trades_count": len(trades),
        "total_social_welfare_inr": welfare,
        "trades": [t.model_dump() for t in trades]
    }


# --- TELEMETRY & SOLCAST LIVE (API) ---

@router.get("/telemetry/solcast-live", tags=["Telemetry"])
async def get_solcast_live_telemetry():
    forecasts = await solcast_client.fetch_live_forecasts()
    return {
        "status": "connected",
        "provider": "Solcast Satellite API",
        "site_id": solcast_client.resource_id,
        "location": "New Delhi, India (28.61°N, 77.20°E)",
        "forecast_intervals_count": len(forecasts),
        "forecasts": forecasts[:48]
    }


@router.get("/telemetry/history", tags=["Telemetry"])
async def get_telemetry_history(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0)
):
    return await db_repo.get_historical_telemetry(limit=limit, offset=offset)


@router.get("/telemetry/forecast-24h", tags=["Telemetry"])
async def get_24h_forecast(node_id: str = Query("node_1", min_length=1, max_length=50)):
    node = next((n for n in simulation_engine.nodes if n.id == node_id), simulation_engine.nodes[0])
    solar = ml_forecaster.forecast_24h_solar(node.solar_capacity_kw, simulation_engine.weather.value)
    demand = ml_forecaster.forecast_24h_demand(node.base_load_kw)
    battery = ml_forecaster.compute_optimal_battery_schedule(node.solar_capacity_kw, node.base_load_kw, node.battery_capacity_kwh)

    return {
        "node_id": node.id,
        "node_name": node.name,
        "solar_forecast": solar,
        "demand_forecast": demand,
        "optimal_battery_schedule": battery
    }


@router.get("/grid/three-phase", tags=["Grid"])
async def get_three_phase_unbalance():
    return three_phase_solver.solve_three_phase_metrics(simulation_engine.nodes)


@router.post("/telemetry/ingest-meter", tags=["Telemetry"])
async def ingest_smart_meter(payload: MeterPayload):
    res = dlms_decoder.process_telemetry_packet(payload)
    for node in simulation_engine.nodes:
        if node.id == payload.node_id:
            node.voltage_volts = payload.voltage_volts
            node.voltage_pu = round(payload.voltage_volts / 230.0, 4)
            if payload.is_exporting:
                node.current_solar_kw = payload.active_power_kw
            else:
                node.current_load_kw = payload.active_power_kw
            break
    return {"status": "telemetry_ingested", "data": res}
