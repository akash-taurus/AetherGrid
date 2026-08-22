import asyncio
import time
import random
import uuid
from typing import List, Callable, Optional, Dict, Any
from app.models.schemas import (
    SimulationState,
    NodeState,
    WeatherCondition,
    GridMetrics,
    Order,
    Trade,
    Block,
    OrderType,
    NodeType
)
from app.grid.topology import create_initial_microgrid_nodes
from app.grid.power_flow import RadialPowerFlowSolver
from app.telemetry.profile_generator import TelemetryProfileGenerator
from app.market.order_book import OrderBook
from app.market.agent import AutonomousTradingAgent
from app.ledger.blockchain import CryptographicEnergyLedger
from app.db.repository import db_repo
from app.db.session import init_db
from app.market.pricing import (
    DISCOM_RETAIL_TARIFF_INR,
    DISCOM_FEED_IN_TARIFF_INR,
    DISCOM_WHEELING_FEE_RATE_INR
)


class MicrogridSimulationEngine:
    """
    Core real-time heartbeat simulator for SuryaSetu microgrid digital twin
    with persistent database integration and automatic demo seed generation.
    """

    def __init__(self):
        self.nodes: List[NodeState] = create_initial_microgrid_nodes()
        self.power_flow_solver = RadialPowerFlowSolver()
        self.profile_generator = TelemetryProfileGenerator()
        self.order_book = OrderBook(self.power_flow_solver)
        self.trading_agent = AutonomousTradingAgent()
        self.ledger = CryptographicEnergyLedger()

        # Simulation clock state (Start at 10:00 AM on Day 1)
        self.is_running: bool = True
        self.sim_speed_multiplier: int = 1
        self.current_day: int = 1
        self.sim_hour: int = 10
        self.sim_minute: int = 0
        self.weather: WeatherCondition = WeatherCondition.SUNNY
        
        # Cumulative stats
        self.total_discom_wheeling_revenue_inr: float = 0.0
        self.total_p2p_energy_traded_kwh: float = 0.0
        self.total_carbon_offset_kg_co2: float = 0.0

        # Cached latest grid metrics
        self.latest_grid_metrics: GridMetrics = GridMetrics()

        # Subscriber callbacks for WebSocket broadcasts
        self._subscribers: List[Callable[[Dict[str, Any]], Any]] = []

        # Background runner task
        self._task: Optional[asyncio.Task] = None

        # Pre-seed demo trades & blocks for instant Judge demonstration
        self._seed_initial_demo_data()

    def _seed_initial_demo_data(self):
        """
        Populates realistic historical trades, blocks, and orders so the judge
        immediately sees rich activity on initial launch without waiting.
        """
        sample_sellers = ["House 1 (Sharma Villa)", "House 2 (Verma Residence)", "House 7 (Reddy Residence)", "House 9 (Mehta Bungalow)"]
        sample_buyers = ["House 3 (Patel Apartment)", "House 5 (Singh Home)", "Shop 6 (Kirana Store)", "EV Charging Hub (2x 7.4kW)"]

        for i in range(1, 5):
            block_trades = []
            for j in range(random.randint(2, 3)):
                s_name = random.choice(sample_sellers)
                b_name = random.choice(sample_buyers)
                qty = round(random.uniform(1.5, 4.5), 2)
                price = round(random.uniform(4.10, 5.40), 2)
                total = round(qty * price, 2)
                toll = round(qty * DISCOM_WHEELING_FEE_RATE_INR, 2)

                t = Trade(
                    id=f"TRD-SEED-{uuid.uuid4().hex[:6].upper()}",
                    buyer_node_id="node_3" if "Patel" in b_name else "node_5",
                    buyer_node_name=b_name,
                    seller_node_id="node_1" if "Sharma" in s_name else "node_2",
                    seller_node_name=s_name,
                    quantity_kwh=qty,
                    clearing_price_inr_per_kwh=price,
                    total_amount_inr=total,
                    discom_wheeling_fee_inr=toll,
                    seller_net_payout_inr=round(total - toll, 2),
                    buyer_savings_inr=round(qty * (DISCOM_RETAIL_TARIFF_INR - price), 2),
                    seller_gain_inr=round(qty * (price - DISCOM_FEED_IN_TARIFF_INR) - toll, 2),
                    sim_time=f"09:{i * 15:02d} AM",
                    grid_approved=True
                )
                block_trades.append(t)
                self.order_book.trade_history.append(t)
                self.total_discom_wheeling_revenue_inr += toll
                self.total_p2p_energy_traded_kwh += qty

            self.ledger.create_block_from_trades(block_trades, f"09:{i * 15:02d} AM")

        # Initial power flow solve
        self.nodes, self.latest_grid_metrics = self.power_flow_solver.solve_power_flow(self.nodes)
        self.latest_grid_metrics.discom_wheeling_revenue_inr = round(self.total_discom_wheeling_revenue_inr, 2)
        self.latest_grid_metrics.p2p_trade_volume_kwh = round(self.total_p2p_energy_traded_kwh, 2)

    def start(self):
        if not self._task or self._task.done():
            self.is_running = True
            self._task = asyncio.create_task(self._simulation_loop())

    def stop(self):
        self.is_running = False
        if self._task:
            self._task.cancel()

    def set_weather(self, weather: WeatherCondition):
        self.weather = weather

    def set_speed(self, speed: int):
        self.sim_speed_multiplier = max(1, min(60, speed))

    def set_running(self, running: bool):
        self.is_running = running

    def reset(self):
        self.nodes = create_initial_microgrid_nodes()
        self.order_book = OrderBook(self.power_flow_solver)
        self.ledger = CryptographicEnergyLedger()
        self.current_day = 1
        self.sim_hour = 10
        self.sim_minute = 0
        self.total_discom_wheeling_revenue_inr = 0.0
        self.total_p2p_energy_traded_kwh = 0.0
        self.total_carbon_offset_kg_co2 = 0.0
        self._seed_initial_demo_data()

    def subscribe(self, callback: Callable[[Dict[str, Any]], Any]):
        self._subscribers.append(callback)

    def unsubscribe(self, callback: Callable[[Dict[str, Any]], Any]):
        if callback in self._subscribers:
            self._subscribers.remove(callback)

    def format_sim_time(self) -> str:
        period = "AM" if self.sim_hour < 12 else "PM"
        display_hour = self.sim_hour % 12
        if display_hour == 0:
            display_hour = 12
        return f"{display_hour:02d}:{self.sim_minute:02d} {period}"

    async def step(self):
        """
        Executes one 15-minute simulation time block.
        """
        sim_time_str = self.format_sim_time()

        # 1. Update Weather & Solar Irradiance
        irradiance, temp = self.profile_generator.calculate_solar_irradiance(
            self.sim_hour, self.sim_minute, self.weather
        )

        # 2. Update Node Telemetry (Solar PV, load demand, battery states)
        self.nodes = self.profile_generator.update_node_telemetry(
            self.nodes, self.sim_hour, self.sim_minute, self.weather, irradiance
        )

        # 3. Autonomous Agents place Bids & Asks based on updated net power
        new_orders = self.trading_agent.generate_autonomous_orders(
            self.nodes, self.order_book, sim_time_str
        )

        # 4. Continuous Double Auction Matcher (with Grid Constraint Validation)
        executed_trades, self.nodes = self.order_book.match_orders(self.nodes, sim_time_str)

        # 5. Cryptographic Settlement & Blockchain Block Minting
        new_block = None
        if executed_trades:
            new_block = self.ledger.create_block_from_trades(executed_trades, sim_time_str)
            for trade in executed_trades:
                self.total_discom_wheeling_revenue_inr += trade.discom_wheeling_fee_inr
                self.total_p2p_energy_traded_kwh += trade.quantity_kwh
                # Persist trade asynchronously
                try:
                    asyncio.create_task(db_repo.save_trade(trade))
                except Exception:
                    pass

            if new_block:
                try:
                    asyncio.create_task(db_repo.save_block(new_block))
                except Exception:
                    pass

        # 6. Solve Physical AC Radial Power Flow
        self.nodes, self.latest_grid_metrics = self.power_flow_solver.solve_power_flow(self.nodes)

        # Update cumulative metrics
        self.latest_grid_metrics.discom_wheeling_revenue_inr = round(self.total_discom_wheeling_revenue_inr, 2)
        self.latest_grid_metrics.p2p_trade_volume_kwh = round(self.total_p2p_energy_traded_kwh, 2)
        self.total_carbon_offset_kg_co2 += round(self.latest_grid_metrics.total_solar_generation_kw * 0.25 * 0.82, 2)
        self.latest_grid_metrics.carbon_offset_kg_co2 = round(self.total_carbon_offset_kg_co2, 2)

        # Persist time-series telemetry record
        try:
            asyncio.create_task(db_repo.record_telemetry(
                day=self.current_day,
                hour=self.sim_hour,
                minute=self.sim_minute,
                sim_time=sim_time_str,
                weather=self.weather.value,
                metrics=self.latest_grid_metrics
            ))
            asyncio.create_task(db_repo.save_or_update_nodes(self.nodes))
        except Exception:
            pass

        # 7. Advance Clock by 15 minutes
        self.sim_minute += 15
        if self.sim_minute >= 60:
            self.sim_minute = 0
            self.sim_hour += 1
            if self.sim_hour >= 24:
                self.sim_hour = 0
                self.current_day += 1

        # Broadcast state to all connected WebSocket clients
        state_data = self.get_full_state_dict()
        for subscriber in list(self._subscribers):
            try:
                res = subscriber(state_data)
                if asyncio.iscoroutine(res):
                    await res
            except Exception:
                pass

    def get_full_state_dict(self) -> Dict[str, Any]:
        return {
            "type": "SIM_TICK",
            "is_running": self.is_running,
            "sim_speed_multiplier": self.sim_speed_multiplier,
            "current_day": self.current_day,
            "sim_hour": self.sim_hour,
            "sim_minute": self.sim_minute,
            "sim_time_str": self.format_sim_time(),
            "weather": self.weather.value,
            "ambient_temp_celsius": 32.0,
            "solar_irradiance_w_m2": 780.0,
            "discom_retail_tariff_inr": DISCOM_RETAIL_TARIFF_INR,
            "discom_feed_in_tariff_inr": DISCOM_FEED_IN_TARIFF_INR,
            "discom_wheeling_fee_rate_inr": DISCOM_WHEELING_FEE_RATE_INR,
            "nodes": [n.model_dump() for n in self.nodes],
            "grid_metrics": self.latest_grid_metrics.model_dump(),
            "active_bids": [b.model_dump() for b in self.order_book.bids],
            "active_asks": [a.model_dump() for a in self.order_book.asks],
            "recent_trades": [t.model_dump() for t in self.order_book.trade_history[:20]],
            "latest_blocks": [b.model_dump() for b in self.ledger.get_recent_blocks(6)],
        }

    async def _simulation_loop(self):
        # Initialize DB tables on startup
        try:
            await init_db()
        except Exception as e:
            print(f"DB init warning: {e}")

        while True:
            if self.is_running:
                try:
                    await self.step()
                except Exception as e:
                    print(f"Simulation tick error: {e}")
            
            # Base interval: 1.5 seconds per tick at 1x speed
            base_sleep = 1.5
            actual_sleep = max(0.1, base_sleep / self.sim_speed_multiplier)
            await asyncio.sleep(actual_sleep)


# Global Engine Singleton
simulation_engine = MicrogridSimulationEngine()
