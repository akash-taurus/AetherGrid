import numpy as np
import scipy.optimize as opt
from typing import List, Tuple, Dict, Any
from app.models.schemas import Order, Trade, NodeState, OrderType, OrderStatus
from app.market.pricing import (
    DISCOM_RETAIL_TARIFF_INR,
    DISCOM_FEED_IN_TARIFF_INR,
    DISCOM_WHEELING_FEE_RATE_INR,
    MIN_TRADE_QUANTITY_KWH
)
import uuid


class SocialWelfareAuctionOptimizer:
    """
    Mixed-Integer / Linear Programming (MILP) Social Welfare Maximization Engine
    for 15-Minute Periodic Call Auctions.
    
    Objective:
      Maximize: Sum_{i, j} (Bid_Price_i - Ask_Price_j) * x_ij
      Subject to:
        - Sum_j x_ij <= Bid_Quantity_i
        - Sum_i x_ij <= Ask_Quantity_j
        - x_ij >= 0
        - x_ij = 0 if Bid_Price_i < Ask_Price_j
    """

    def clear_periodic_call_auction(
        self, 
        bids: List[Order], 
        asks: List[Order], 
        nodes: List[NodeState],
        sim_time_str: str,
        transformer_headroom_kwh: float = 50.0
    ) -> Tuple[List[Trade], float]:
        
        valid_bids = [b for b in bids if b.status == OrderStatus.OPEN and b.remaining_kwh >= MIN_TRADE_QUANTITY_KWH]
        valid_asks = [a for a in asks if a.status == OrderStatus.OPEN and a.remaining_kwh >= MIN_TRADE_QUANTITY_KWH]

        if not valid_bids or not valid_asks:
            return [], 0.0

        num_bids = len(valid_bids)
        num_asks = len(valid_asks)
        num_vars = num_bids * num_asks

        # Cost vector c (scipy linprog minimizes c^T x, so c = -(Bid_i - Ask_j))
        c = np.zeros(num_vars)
        for i in range(num_bids):
            for j in range(num_asks):
                idx = i * num_asks + j
                bid_price = valid_bids[i].price_inr_per_kwh
                ask_price = valid_asks[j].price_inr_per_kwh

                # Prevent self-trading
                if valid_bids[i].node_id == valid_asks[j].node_id:
                    c[idx] = 1e6  # heavily penalize
                elif bid_price >= ask_price:
                    # Economic surplus = Bid - Ask
                    c[idx] = -(bid_price - ask_price)
                else:
                    c[idx] = 1e6  # cannot trade at negative surplus

        # Inequality constraints A_ub * x <= b_ub
        # 1. Buyer constraints: sum_j x_ij <= Q_bid_i
        # 2. Seller constraints: sum_i x_ij <= Q_ask_j
        # 3. Feeder capacity: sum_{i,j} x_ij <= transformer_headroom
        num_constraints = num_bids + num_asks + 1
        A_ub = np.zeros((num_constraints, num_vars))
        b_ub = np.zeros(num_constraints)

        # Buyer limits
        for i in range(num_bids):
            for j in range(num_asks):
                A_ub[i, i * num_asks + j] = 1.0
            b_ub[i] = valid_bids[i].remaining_kwh

        # Seller limits
        for j in range(num_asks):
            row = num_bids + j
            for i in range(num_bids):
                A_ub[row, i * num_asks + j] = 1.0
            b_ub[row] = valid_asks[j].remaining_kwh

        # Feeder headroom limit
        A_ub[-1, :] = 1.0
        b_ub[-1] = transformer_headroom_kwh

        # Bounds for each x_ij: [0, infinity)
        bounds = [(0, None) for _ in range(num_vars)]

        # Solve Linear Program using HiGHS / simplex
        res = opt.linprog(c, A_ub=A_ub, b_ub=b_ub, bounds=bounds, method='highs')

        if not res.success:
            return [], 0.0

        optimal_x = res.x.reshape((num_bids, num_asks))
        total_social_welfare = float(-res.fun)

        executed_trades: List[Trade] = []
        node_map = {n.id: n for n in nodes}

        for i in range(num_bids):
            for j in range(num_asks):
                qty = float(optimal_x[i, j])
                if qty >= MIN_TRADE_QUANTITY_KWH:
                    bid = valid_bids[i]
                    ask = valid_asks[j]

                    buyer_node = node_map.get(bid.node_id)
                    seller_node = node_map.get(ask.node_id)

                    if not buyer_node or not seller_node:
                        continue

                    # Clearing price is midpoint of bid & ask
                    clearing_price = round((bid.price_inr_per_kwh + ask.price_inr_per_kwh) / 2.0, 2)
                    total_amt = round(qty * clearing_price, 2)
                    wheeling_fee = round(qty * DISCOM_WHEELING_FEE_RATE_INR, 2)
                    seller_payout = round(total_amt - wheeling_fee, 2)

                    buyer_savings = round(qty * (DISCOM_RETAIL_TARIFF_INR - clearing_price), 2)
                    seller_gain = round(qty * (clearing_price - DISCOM_FEED_IN_TARIFF_INR) - wheeling_fee, 2)

                    trade = Trade(
                        id=f"OPT-{uuid.uuid4().hex[:8].upper()}",
                        buyer_node_id=buyer_node.id,
                        buyer_node_name=buyer_node.name,
                        seller_node_id=seller_node.id,
                        seller_node_name=seller_node.name,
                        quantity_kwh=round(qty, 3),
                        clearing_price_inr_per_kwh=clearing_price,
                        total_amount_inr=total_amt,
                        discom_wheeling_fee_inr=wheeling_fee,
                        seller_net_payout_inr=seller_payout,
                        buyer_savings_inr=buyer_savings,
                        seller_gain_inr=seller_gain,
                        sim_time=sim_time_str,
                        grid_approved=True
                    )

                    # Update orders
                    bid.remaining_kwh = round(max(0.0, bid.remaining_kwh - qty), 3)
                    ask.remaining_kwh = round(max(0.0, ask.remaining_kwh - qty), 3)

                    if bid.remaining_kwh < MIN_TRADE_QUANTITY_KWH:
                        bid.status = OrderStatus.FILLED
                    else:
                        bid.status = OrderStatus.PARTIALLY_FILLED

                    if ask.remaining_kwh < MIN_TRADE_QUANTITY_KWH:
                        ask.status = OrderStatus.FILLED
                    else:
                        ask.status = OrderStatus.PARTIALLY_FILLED

                    # Update balances
                    buyer_node.inr_balance = round(buyer_node.inr_balance - total_amt, 2)
                    buyer_node.total_energy_bought_kwh = round(buyer_node.total_energy_bought_kwh + qty, 3)
                    buyer_node.savings_vs_discom_inr = round(buyer_node.savings_vs_discom_inr + buyer_savings, 2)

                    seller_node.inr_balance = round(seller_node.inr_balance + seller_payout, 2)
                    seller_node.total_energy_sold_kwh = round(seller_node.total_energy_sold_kwh + qty, 3)
                    seller_node.energy_tokens = round(max(0.0, seller_node.energy_tokens - qty), 2)
                    seller_node.savings_vs_discom_inr = round(seller_node.savings_vs_discom_inr + seller_gain, 2)

                    executed_trades.append(trade)

        return executed_trades, round(total_social_welfare, 2)


social_welfare_optimizer = SocialWelfareAuctionOptimizer()
