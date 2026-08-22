from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
import time


class NodeType(str, Enum):
    PROSUMER = "prosumer"
    CONSUMER = "consumer"
    COMMERCIAL = "commercial"
    EV_CHARGER = "ev_charger"
    COMMUNITY_BATTERY = "community_battery"


class WeatherCondition(str, Enum):
    SUNNY = "sunny"
    PARTLY_CLOUDY = "partly_cloudy"
    OVERCAST = "overcast"
    RAINY = "rainy"


class OrderType(str, Enum):
    BID = "bid"  # Buyer wants to buy kWh
    ASK = "ask"  # Seller wants to sell kWh


class OrderStatus(str, Enum):
    OPEN = "open"
    PARTIALLY_FILLED = "partially_filled"
    FILLED = "filled"
    CANCELLED = "cancelled"
    REJECTED_GRID_CONSTRAINT = "rejected_grid_constraint"


class NodeState(BaseModel):
    id: str
    name: str
    type: NodeType
    bus_index: int
    distance_meters: float
    
    # Solar PV
    solar_capacity_kw: float = 0.0
    current_solar_kw: float = 0.0
    
    # Load
    base_load_kw: float = 0.0
    current_load_kw: float = 0.0
    
    # Battery Energy Storage System (BESS)
    battery_capacity_kwh: float = 0.0
    battery_soc_percent: float = 0.0
    battery_power_kw: float = 0.0  # +ve charging, -ve discharging
    
    # Net Balance (+ve export surplus, -ve import deficit)
    net_power_kw: float = 0.0
    
    # Electrical state
    voltage_pu: float = 1.00
    voltage_volts: float = 230.0
    voltage_status: str = "normal"  # normal, warning, critical_over, critical_under
    
    # Wallet & Financials
    inr_balance: float = 1000.0
    energy_tokens: float = 0.0
    total_energy_sold_kwh: float = 0.0
    total_energy_bought_kwh: float = 0.0
    savings_vs_discom_inr: float = 0.0
    
    # Auto-trading agent setting
    auto_trade_enabled: bool = True
    target_buy_max_price: float = 6.50
    target_sell_min_price: float = 3.50


class Order(BaseModel):
    id: str
    node_id: str
    node_name: str
    order_type: OrderType
    quantity_kwh: float
    remaining_kwh: float
    price_inr_per_kwh: float
    created_at_sim_time: str
    timestamp: float = Field(default_factory=time.time)
    status: OrderStatus = OrderStatus.OPEN


class Trade(BaseModel):
    id: str
    buyer_node_id: str
    buyer_node_name: str
    seller_node_id: str
    seller_node_name: str
    quantity_kwh: float
    clearing_price_inr_per_kwh: float
    total_amount_inr: float
    discom_wheeling_fee_inr: float
    seller_net_payout_inr: float
    buyer_savings_inr: float  # compared to DISCOM tariff ₹8.0/kWh
    seller_gain_inr: float     # compared to feed-in tariff ₹2.25/kWh
    sim_time: str
    timestamp: float = Field(default_factory=time.time)
    grid_approved: bool = True
    block_hash: Optional[str] = None
    zk_proof_hash: Optional[str] = None


class GridMetrics(BaseModel):
    transformer_rated_kva: float = 250.0
    transformer_load_kva: float = 0.0
    transformer_load_percent: float = 0.0
    transformer_status: str = "normal"  # normal, warning, overloaded
    reverse_power_flow: bool = False
    reverse_power_kw: float = 0.0
    
    total_solar_generation_kw: float = 0.0
    total_demand_kw: float = 0.0
    net_grid_import_kw: float = 0.0
    net_grid_export_kw: float = 0.0
    
    total_line_losses_kw: float = 0.0
    min_voltage_pu: float = 1.00
    max_voltage_pu: float = 1.00
    voltage_violations_count: int = 0
    
    discom_wheeling_revenue_inr: float = 0.0
    p2p_trade_volume_kwh: float = 0.0
    carbon_offset_kg_co2: float = 0.0


class Block(BaseModel):
    index: int
    timestamp: float
    sim_time: str
    trades_count: int
    trades: List[Trade]
    previous_hash: str
    merkle_root: str
    hash: str
    nonce: int
    zk_verification_status: str = "VERIFIED_VALID"


class SimulationState(BaseModel):
    is_running: bool = True
    sim_speed_multiplier: int = 1  # 1x, 5x, 15x, 60x
    current_day: int = 1
    sim_hour: int = 10
    sim_minute: int = 0
    sim_time_str: str = "10:00 AM"
    weather: WeatherCondition = WeatherCondition.SUNNY
    cloud_cover_percent: float = 10.0
    ambient_temp_celsius: float = 32.0
    solar_irradiance_w_m2: float = 780.0
    
    discom_retail_tariff_inr: float = 8.00
    discom_feed_in_tariff_inr: float = 2.25
    discom_wheeling_fee_rate_inr: float = 0.75
    
    nodes: List[NodeState] = []
    grid_metrics: GridMetrics = Field(default_factory=GridMetrics)
    active_bids: List[Order] = []
    active_asks: List[Order] = []
    recent_trades: List[Trade] = []
    latest_blocks: List[Block] = []


class ManualOrderRequest(BaseModel):
    node_id: str
    order_type: OrderType
    quantity_kwh: float
    price_inr_per_kwh: float

