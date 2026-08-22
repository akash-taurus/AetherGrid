import uuid
import random
from typing import List
from app.models.schemas import NodeState, Order, OrderType, OrderStatus, NodeType
from app.market.order_book import OrderBook


class AutonomousTradingAgent:
    """
    Simulates intelligent decentralized trading agents representing
    each prosumer, consumer, and EV charging station.
    """

    def generate_autonomous_orders(self, nodes: List[NodeState], order_book: OrderBook, sim_time_str: str) -> List[Order]:
        new_orders: List[Order] = []

        for node in nodes:
            if not node.auto_trade_enabled:
                continue

            # 15-min energy interval (0.25 hour)
            net_p = node.net_power_kw

            # Check if node already has an open order in this book
            has_open_bid = any(b.node_id == node.id and b.status == OrderStatus.OPEN for b in order_book.bids)
            has_open_ask = any(a.node_id == node.id and a.status == OrderStatus.OPEN for a in order_book.asks)

            # PROSUMER SURPLUS: Sell excess power
            if net_p > 0.4 and not has_open_ask:
                surplus_kwh = round(net_p * 0.25, 3)
                if surplus_kwh >= 0.1:
                    # Dynamic pricing strategy: Prosumers undercut standard retail tariff ₹8.00
                    # but stay well above feed-in tariff ₹2.25
                    base_price = node.target_sell_min_price
                    # If battery is almost full, sell more aggressively
                    if node.battery_soc_percent > 85.0:
                        offer_price = round(max(base_price, base_price + random.uniform(0.1, 0.5)), 2)
                    else:
                        offer_price = round(base_price + random.uniform(0.4, 1.2), 2)

                    order = Order(
                        id=f"ORD-ASK-{uuid.uuid4().hex[:6].upper()}",
                        node_id=node.id,
                        node_name=node.name,
                        order_type=OrderType.ASK,
                        quantity_kwh=surplus_kwh,
                        remaining_kwh=surplus_kwh,
                        price_inr_per_kwh=min(7.20, offer_price),
                        created_at_sim_time=sim_time_str,
                        status=OrderStatus.OPEN
                    )
                    order_book.add_order(order)
                    new_orders.append(order)

            # DEFICIT CONSUMER: Buy cheap clean power
            elif net_p < -0.4 and not has_open_bid:
                deficit_kwh = round(abs(net_p) * 0.25, 3)
                if deficit_kwh >= 0.1:
                    # Consumers are willing to pay up to ₹6.50 - ₹7.00 to save vs DISCOM's ₹8.00
                    max_p = node.target_buy_max_price
                    bid_price = round(max(4.00, max_p - random.uniform(0.1, 0.8)), 2)

                    order = Order(
                        id=f"ORD-BID-{uuid.uuid4().hex[:6].upper()}",
                        node_id=node.id,
                        node_name=node.name,
                        order_type=OrderType.BID,
                        quantity_kwh=deficit_kwh,
                        remaining_kwh=deficit_kwh,
                        price_inr_per_kwh=bid_price,
                        created_at_sim_time=sim_time_str,
                        status=OrderStatus.OPEN
                    )
                    order_book.add_order(order)
                    new_orders.append(order)

        return new_orders
