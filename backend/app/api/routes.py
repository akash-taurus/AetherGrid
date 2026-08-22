import uuid
from typing import Dict, Any, Optional, List
from fastapi import APIRouter, HTTPException, Depends

from app.core.simulator import simulation_engine
from app.models.schemas import (
    Order, 
    OrderType, 
    OrderStatus, 
    WeatherCondition,
    ManualOrderRequest
)
from app.db.repository import db_repo
from app.telemetry.ml_forecaster import ml_forecaster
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


router = APIRouter()


# Seed default credentials configuration
DEFAULT_SEED_USERS = [
    {
        "id": "usr_1",
        "username": "prosumer_sharma",
        "hashed_password": hash_password("surya123"),
        "role": "prosumer",
        "associated_node_id": "node_1"
    },
    {
        "id": "usr_2",
        "username": "discom_operator",
        "hashed_password": hash_password("operator123"),
        "role": "operator",
        "associated_node_id": None
    }
]


@router.get("/state")
async def get_state() -> Dict[str, Any]:
    return simulation_engine.get_full_state_dict()


# --- AUTHENTICATION & RBAC (SQLite Database Backed) ---

@router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserAuthSchema):
    # Ensure default seed users exist in DB
    await db_repo.seed_default_users(DEFAULT_SEED_USERS)

    user = await db_repo.get_user_by_username(credentials.username)
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_access_token({
        "sub": user.username,
        "role": user.role,
        "associated_node_id": user.associated_node_id
    })

    return TokenResponse(
        access_token=token,
        role=user.role,
        username=user.username,
        associated_node_id=user.associated_node_id
    )


@router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserAuthSchema):
    await db_repo.seed_default_users(DEFAULT_SEED_USERS)

    existing = await db_repo.get_user_by_username(user_data.username)
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")

    new_user_id = f"usr_{uuid.uuid4().hex[:6]}"
    hashed_pwd = hash_password(user_data.password)
    new_user = await db_repo.create_user(
        user_id=new_user_id,
        username=user_data.username,
        hashed_password=hashed_pwd,
        role=user_data.role,
        associated_node_id=user_data.associated_node_id or "node_1"
    )

    token = create_access_token({
        "sub": new_user.username,
        "role": new_user.role,
        "associated_node_id": new_user.associated_node_id
    })

    return TokenResponse(
        access_token=token,
        role=new_user.role,
        username=new_user.username,
        associated_node_id=new_user.associated_node_id
    )


@router.get("/auth/me")
async def get_my_profile(current_user: Dict[str, Any] = Depends(get_current_user)):
    return current_user


# --- SIMULATION & OPERATOR CONTROLS ---

@router.post("/control/play")
async def play_simulation():
    simulation_engine.set_running(True)
    return {"status": "success", "is_running": True}


@router.post("/control/pause")
async def pause_simulation():
    simulation_engine.set_running(False)
    return {"status": "success", "is_running": False}


@router.post("/control/step")
async def step_simulation():
    await simulation_engine.step()
    return simulation_engine.get_full_state_dict()


@router.post("/control/reset")
async def reset_simulation():
    simulation_engine.reset()
    await simulation_engine.step()
    return {"status": "success", "message": "Simulation reset successfully"}


@router.post("/control/reset-history")
async def reset_history():
    await db_repo.clear_simulation_history()
    return {"status": "success", "message": "Historical simulation database records cleared"}


@router.post("/control/speed")
async def set_speed(multiplier: int):
    simulation_engine.set_speed(multiplier)
    return {"status": "success", "sim_speed_multiplier": simulation_engine.sim_speed_multiplier}


@router.post("/control/weather")
async def set_weather(weather: WeatherCondition):
    simulation_engine.set_weather(weather)
    return {"status": "success", "weather": simulation_engine.weather}


@router.post("/nodes/{node_id}/toggle-auto")
async def toggle_node_auto(node_id: str):
    for node in simulation_engine.nodes:
        if node.id == node_id:
            node.auto_trade_enabled = not node.auto_trade_enabled
            return {"status": "success", "node_id": node_id, "auto_trade_enabled": node.auto_trade_enabled}
    raise HTTPException(status_code=404, detail="Node not found")


@router.post("/orders/place")
async def place_manual_order(params: ManualOrderRequest):
    target_node = next((n for n in simulation_engine.nodes if n.id == params.node_id), None)
    if not target_node:
        raise HTTPException(status_code=404, detail="Node not found")

    if params.quantity_kwh <= 0.05:
        raise HTTPException(status_code=400, detail="Quantity must be >= 0.05 kWh")

    order = Order(
        id=f"ORD-MANUAL-{uuid.uuid4().hex[:6].upper()}",
        node_id=target_node.id,
        node_name=target_node.name,
        order_type=params.order_type,
        quantity_kwh=round(params.quantity_kwh, 3),
        remaining_kwh=round(params.quantity_kwh, 3),
        price_inr_per_kwh=round(params.price_inr_per_kwh, 2),
        created_at_sim_time=simulation_engine.format_sim_time(),
        status=OrderStatus.OPEN
    )

    simulation_engine.order_book.add_order(order)
    return {"status": "success", "order": order.model_dump()}


@router.delete("/orders/{order_id}")
@router.post("/orders/{order_id}/cancel")
async def cancel_order(order_id: str):
    success = simulation_engine.order_book.cancel_order(order_id)
    if not success:
        raise HTTPException(status_code=404, detail="Order not found or already closed")
    return {"status": "success", "order_id": order_id, "message": "Order cancelled successfully"}



# --- ADVANCED MODULE ENDPOINTS ---

@router.get("/telemetry/forecast-24h")
async def get_24h_forecast(node_id: str = "node_1"):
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


@router.get("/telemetry/history")
async def get_telemetry_history(limit: int = 50):
    return await db_repo.get_historical_telemetry(limit)


@router.post("/market/clear-social-welfare")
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


@router.get("/grid/three-phase")
async def get_three_phase_unbalance():
    return three_phase_solver.solve_three_phase_metrics(simulation_engine.nodes)


@router.post("/telemetry/ingest-meter")
async def ingest_smart_meter(payload: MeterPayload):
    res = dlms_decoder.process_telemetry_packet(payload)
    # If node exists, update its physical telemetry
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
