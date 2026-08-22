import time
from sqlalchemy import Column, String, Integer, Float, Boolean, Text, ForeignKey, BigInteger
from sqlalchemy.orm import relationship
from app.db.session import Base


class NodeModel(Base):
    __tablename__ = "nodes"

    id = Column(String(50), primary_key=True)
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)
    bus_index = Column(Integer, nullable=False)
    distance_meters = Column(Float, default=50.0)
    
    solar_capacity_kw = Column(Float, default=0.0)
    base_load_kw = Column(Float, default=0.0)
    battery_capacity_kwh = Column(Float, default=0.0)
    battery_soc_percent = Column(Float, default=50.0)
    
    inr_balance = Column(Float, default=1000.0)
    energy_tokens = Column(Float, default=0.0)
    total_energy_sold_kwh = Column(Float, default=0.0)
    total_energy_bought_kwh = Column(Float, default=0.0)
    savings_vs_discom_inr = Column(Float, default=0.0)
    
    auto_trade_enabled = Column(Boolean, default=True)
    target_buy_max_price = Column(Float, default=6.50)
    target_sell_min_price = Column(Float, default=3.50)


class TradeModel(Base):
    __tablename__ = "trades"

    id = Column(String(50), primary_key=True)
    buyer_node_id = Column(String(50), nullable=False)
    buyer_node_name = Column(String(100), nullable=False)
    seller_node_id = Column(String(50), nullable=False)
    seller_node_name = Column(String(100), nullable=False)
    quantity_kwh = Column(Float, nullable=False)
    clearing_price_inr_per_kwh = Column(Float, nullable=False)
    total_amount_inr = Column(Float, nullable=False)
    discom_wheeling_fee_inr = Column(Float, nullable=False)
    seller_net_payout_inr = Column(Float, nullable=False)
    buyer_savings_inr = Column(Float, nullable=False)
    seller_gain_inr = Column(Float, nullable=False)
    sim_time = Column(String(50), nullable=False)
    timestamp = Column(Float, default=time.time)
    block_hash = Column(String(100), nullable=True)
    zk_proof_hash = Column(String(100), nullable=True)


class BlockModel(Base):
    __tablename__ = "blocks"

    index = Column(Integer, primary_key=True)
    timestamp = Column(Float, default=time.time)
    sim_time = Column(String(50), nullable=False)
    trades_count = Column(Integer, default=0)
    previous_hash = Column(String(100), nullable=False)
    merkle_root = Column(String(100), nullable=False)
    hash = Column(String(100), nullable=False)
    nonce = Column(BigInteger, default=0)
    zk_verification_status = Column(String(100), default="VERIFIED_VALID_GROTH16")


class TelemetryRecordModel(Base):
    __tablename__ = "telemetry_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    day = Column(Integer, nullable=False)
    hour = Column(Integer, nullable=False)
    minute = Column(Integer, nullable=False)
    sim_time = Column(String(50), nullable=False)
    weather = Column(String(50), nullable=False)
    
    total_solar_kw = Column(Float, nullable=False)
    total_demand_kw = Column(Float, nullable=False)
    transformer_load_kva = Column(Float, nullable=False)
    transformer_load_percent = Column(Float, nullable=False)
    line_losses_kw = Column(Float, nullable=False)
    min_voltage_pu = Column(Float, nullable=False)
    max_voltage_pu = Column(Float, nullable=False)
    p2p_traded_kwh = Column(Float, default=0.0)
    discom_toll_inr = Column(Float, default=0.0)
    created_at = Column(Float, default=time.time)


class UserModel(Base):
    __tablename__ = "users"

    id = Column(String(50), primary_key=True)
    username = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    role = Column(String(50), default="prosumer")  # prosumer, operator, admin
    associated_node_id = Column(String(50), nullable=True)
    created_at = Column(Float, default=time.time)
