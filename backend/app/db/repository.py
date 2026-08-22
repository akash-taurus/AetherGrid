import time
from typing import List, Optional
from sqlalchemy import select, desc
from app.db.session import AsyncSessionLocal, get_db_transaction
from app.db.models import NodeModel, TradeModel, BlockModel, TelemetryRecordModel, UserModel
from app.models.schemas import NodeState, Trade, Block, GridMetrics


class DatabaseRepository:
    """
    Handles asynchronous transactional database persistence for microgrid state,
    trade history, blockchain blocks, and time-series telemetry.
    """

    async def save_or_update_nodes(self, nodes: List[NodeState]):
        async with get_db_transaction() as session:
            for n in nodes:
                node_db = await session.get(NodeModel, n.id)
                if not node_db:
                    node_db = NodeModel(
                        id=n.id,
                        name=n.name,
                        type=n.type.value if hasattr(n.type, 'value') else str(n.type),
                        bus_index=n.bus_index,
                        distance_meters=n.distance_meters,
                        solar_capacity_kw=n.solar_capacity_kw,
                        base_load_kw=n.base_load_kw,
                        battery_capacity_kwh=n.battery_capacity_kwh,
                        battery_soc_percent=n.battery_soc_percent,
                        inr_balance=n.inr_balance,
                        energy_tokens=n.energy_tokens,
                        total_energy_sold_kwh=n.total_energy_sold_kwh,
                        total_energy_bought_kwh=n.total_energy_bought_kwh,
                        savings_vs_discom_inr=n.savings_vs_discom_inr,
                        auto_trade_enabled=n.auto_trade_enabled,
                        target_buy_max_price=n.target_buy_max_price,
                        target_sell_min_price=n.target_sell_min_price,
                    )
                    session.add(node_db)
                else:
                    node_db.battery_soc_percent = n.battery_soc_percent
                    node_db.inr_balance = n.inr_balance
                    node_db.energy_tokens = n.energy_tokens
                    node_db.total_energy_sold_kwh = n.total_energy_sold_kwh
                    node_db.total_energy_bought_kwh = n.total_energy_bought_kwh
                    node_db.savings_vs_discom_inr = n.savings_vs_discom_inr
                    node_db.auto_trade_enabled = n.auto_trade_enabled

    async def save_trade(self, trade: Trade):
        async with get_db_transaction() as session:
            existing = await session.get(TradeModel, trade.id)
            if not existing:
                trade_db = TradeModel(
                    id=trade.id,
                    buyer_node_id=trade.buyer_node_id,
                    buyer_node_name=trade.buyer_node_name,
                    seller_node_id=trade.seller_node_id,
                    seller_node_name=trade.seller_node_name,
                    quantity_kwh=trade.quantity_kwh,
                    clearing_price_inr_per_kwh=trade.clearing_price_inr_per_kwh,
                    total_amount_inr=trade.total_amount_inr,
                    discom_wheeling_fee_inr=trade.discom_wheeling_fee_inr,
                    seller_net_payout_inr=trade.seller_net_payout_inr,
                    buyer_savings_inr=trade.buyer_savings_inr,
                    seller_gain_inr=trade.seller_gain_inr,
                    sim_time=trade.sim_time,
                    timestamp=trade.timestamp,
                    block_hash=trade.block_hash,
                    zk_proof_hash=trade.zk_proof_hash,
                )
                session.add(trade_db)

    async def save_block(self, block: Block):
        async with get_db_transaction() as session:
            existing = await session.get(BlockModel, block.index)
            if not existing:
                block_db = BlockModel(
                    index=block.index,
                    timestamp=block.timestamp,
                    sim_time=block.sim_time,
                    trades_count=block.trades_count,
                    previous_hash=block.previous_hash,
                    merkle_root=block.merkle_root,
                    hash=block.hash,
                    nonce=block.nonce,
                    zk_verification_status=block.zk_verification_status,
                )
                session.add(block_db)

    async def record_telemetry(self, day: int, hour: int, minute: int, sim_time: str, weather: str, metrics: GridMetrics):
        async with get_db_transaction() as session:
            record = TelemetryRecordModel(
                day=day,
                hour=hour,
                minute=minute,
                sim_time=sim_time,
                weather=weather,
                total_solar_kw=metrics.total_solar_generation_kw,
                total_demand_kw=metrics.total_demand_kw,
                transformer_load_kva=metrics.transformer_load_kva,
                transformer_load_percent=metrics.transformer_load_percent,
                line_losses_kw=metrics.total_line_losses_kw,
                min_voltage_pu=metrics.min_voltage_pu,
                max_voltage_pu=metrics.max_voltage_pu,
                p2p_traded_kwh=metrics.p2p_trade_volume_kwh,
                discom_toll_inr=metrics.discom_wheeling_revenue_inr,
            )
            session.add(record)

    async def get_historical_telemetry(self, limit: int = 50, offset: int = 0) -> dict:
        async with AsyncSessionLocal() as session:
            stmt = select(TelemetryRecordModel).order_by(desc(TelemetryRecordModel.id)).offset(offset).limit(limit)
            result = await session.execute(stmt)
            records = result.scalars().all()
            
            # Count total
            count_stmt = select(TelemetryRecordModel.id)
            count_res = await session.execute(count_stmt)
            total = len(count_res.scalars().all())

            return {
                "total_records": total,
                "limit": limit,
                "offset": offset,
                "data": [
                    {
                        "day": r.day,
                        "sim_time": r.sim_time,
                        "weather": r.weather,
                        "solar_kw": r.total_solar_kw,
                        "demand_kw": r.total_demand_kw,
                        "transformer_load_percent": r.transformer_load_percent,
                        "line_losses_kw": r.line_losses_kw,
                        "min_voltage_pu": r.min_voltage_pu,
                        "max_voltage_pu": r.max_voltage_pu,
                    }
                    for r in reversed(records)
                ]
            }


db_repo = DatabaseRepository()
