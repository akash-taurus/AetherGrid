import uuid
import time
from typing import List, Tuple, Optional
from app.models.schemas import Order, Trade, OrderType, OrderStatus, NodeState
from app.market.pricing import (
    DISCOM_RETAIL_TARIFF_INR,
    DISCOM_FEED_IN_TARIFF_INR,
    DISCOM_WHEELING_FEE_RATE_INR,
    MIN_TRADE_QUANTITY_KWH
)
from app.grid.power_flow import RadialPowerFlowSolver


class OrderBook:
    """
    Continuous Double Auction (CDA) Order Book Engine with
    Grid Physical Feasibility Validation.
    """

    def __init__(self, power_flow_solver: RadialPowerFlowSolver):
        self.bids: List[Order] = []  # Buyers (sorted descending by price)
        self.asks: List[Order] = []  # Sellers (sorted ascending by price)
        self.trade_history: List[Trade] = []
        self.power_flow_solver = power_flow_solver

    def add_order(self, order: Order) -> Order:
        if order.order_type == OrderType.BID:
            self.bids.append(order)
            self._sort_bids()
        else:
            self.asks.append(order)
            self._sort_asks()
        return order

    def _sort_bids(self):
        # Highest price first, then earliest timestamp
        self.bids.sort(key=lambda o: (-o.price_inr_per_kwh, o.timestamp))

    def _sort_asks(self):
        # Lowest price first, then earliest timestamp
        self.asks.sort(key=lambda o: (o.price_inr_per_kwh, o.timestamp))

    def cancel_order(self, order_id: str) -> bool:
        for b in self.bids:
            if b.id == order_id:
                b.status = OrderStatus.CANCELLED
                self.bids.remove(b)
                return True
        for a in self.asks:
            if a.id == order_id:
                a.status = OrderStatus.CANCELLED
                self.asks.remove(a)
                return True
        return False

    def match_orders(self, nodes: List[NodeState], sim_time_str: str) -> Tuple[List[Trade], List[NodeState]]:
        """
        Executes continuous double auction matching.
        Validates grid constraints before confirming each trade.
        """
        executed_trades: List[Trade] = []
        node_map = {n.id: n for n in nodes}

        # Filter out inactive or filled orders
        self.bids = [b for b in self.bids if b.status == OrderStatus.OPEN and b.remaining_kwh >= MIN_TRADE_QUANTITY_KWH]
        self.asks = [a for a in self.asks if a.status == OrderStatus.OPEN and a.remaining_kwh >= MIN_TRADE_QUANTITY_KWH]

        b_idx = 0
        while b_idx < len(self.bids):
            bid = self.bids[b_idx]
            a_idx = 0
            bid_matched = False

            while a_idx < len(self.asks):
                ask = self.asks[a_idx]

                # Prevent self-trading
                if bid.node_id == ask.node_id:
                    a_idx += 1
                    continue

                # Check price match condition (Buyer's bid >= Seller's ask)
                if bid.price_inr_per_kwh >= ask.price_inr_per_kwh:
                    # Trade quantity
                    matched_qty = min(bid.remaining_kwh, ask.remaining_kwh)
                    if matched_qty < MIN_TRADE_QUANTITY_KWH:
                        a_idx += 1
                        continue

                    # Clearing price (k-Double Auction midpoint)
                    clearing_price = round((bid.price_inr_per_kwh + ask.price_inr_per_kwh) / 2.0, 2)

                    # Get physical bus indices
                    buyer_node = node_map.get(bid.node_id)
                    seller_node = node_map.get(ask.node_id)

                    if not buyer_node or not seller_node:
                        a_idx += 1
                        continue

                    # Grid Safety Validation
                    is_safe, reason = self.power_flow_solver.validate_trade_grid_safety(
                        nodes, seller_node.bus_index, buyer_node.bus_index, matched_qty
                    )

                    if not is_safe:
                        # Grid congested, cannot execute this trade path
                        ask.status = OrderStatus.REJECTED_GRID_CONSTRAINT
                        a_idx += 1
                        continue

                    # Execute Trade!
                    total_amt = round(matched_qty * clearing_price, 2)
                    wheeling_fee = round(matched_qty * DISCOM_WHEELING_FEE_RATE_INR, 2)
                    seller_payout = round(total_amt - wheeling_fee, 2)

                    buyer_savings = round(matched_qty * (DISCOM_RETAIL_TARIFF_INR - clearing_price), 2)
                    seller_gain = round(matched_qty * (clearing_price - DISCOM_FEED_IN_TARIFF_INR) - wheeling_fee, 2)

                    trade = Trade(
                        id=f"TRD-{uuid.uuid4().hex[:8].upper()}",
                        buyer_node_id=buyer_node.id,
                        buyer_node_name=buyer_node.name,
                        seller_node_id=seller_node.id,
                        seller_node_name=seller_node.name,
                        quantity_kwh=round(matched_qty, 3),
                        clearing_price_inr_per_kwh=clearing_price,
                        total_amount_inr=total_amt,
                        discom_wheeling_fee_inr=wheeling_fee,
                        seller_net_payout_inr=seller_payout,
                        buyer_savings_inr=buyer_savings,
                        seller_gain_inr=seller_gain,
                        sim_time=sim_time_str,
                        grid_approved=True
                    )

                    # Update order quantities
                    bid.remaining_kwh = round(bid.remaining_kwh - matched_qty, 3)
                    ask.remaining_kwh = round(ask.remaining_kwh - matched_qty, 3)

                    if bid.remaining_kwh < MIN_TRADE_QUANTITY_KWH:
                        bid.status = OrderStatus.FILLED
                        bid_matched = True

                    if ask.remaining_kwh < MIN_TRADE_QUANTITY_KWH:
                        ask.status = OrderStatus.FILLED
                        self.asks.pop(a_idx)
                    else:
                        a_idx += 1

                    # Update node financial balances
                    buyer_node.inr_balance = round(buyer_node.inr_balance - total_amt, 2)
                    buyer_node.total_energy_bought_kwh = round(buyer_node.total_energy_bought_kwh + matched_qty, 3)
                    buyer_node.savings_vs_discom_inr = round(buyer_node.savings_vs_discom_inr + buyer_savings, 2)

                    seller_node.inr_balance = round(seller_node.inr_balance + seller_payout, 2)
                    seller_node.total_energy_sold_kwh = round(seller_node.total_energy_sold_kwh + matched_qty, 3)
                    seller_node.energy_tokens = round(max(0.0, seller_node.energy_tokens - matched_qty), 2)
                    seller_node.savings_vs_discom_inr = round(seller_node.savings_vs_discom_inr + seller_gain, 2)

                    executed_trades.append(trade)
                    self.trade_history.insert(0, trade)

                    if bid_matched:
                        break
                else:
                    # Since asks are sorted ascending, no further asks will match this bid
                    break

            if bid_matched:
                self.bids.pop(b_idx)
            else:
                b_idx += 1

        return executed_trades, nodes

    def clear_old_orders(self):
        # Remove expired open orders from previous slot if unfulfilled
        self.bids = [b for b in self.bids if b.status == OrderStatus.OPEN]
        self.asks = [a for a in self.asks if a.status == OrderStatus.OPEN]
