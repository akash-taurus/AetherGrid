import pytest
from app.models.schemas import Order, OrderType, OrderStatus
from app.grid.power_flow import RadialPowerFlowSolver
from app.grid.topology import create_initial_microgrid_nodes
from app.market.order_book import OrderBook


def test_order_book_matching_and_midpoint_pricing():
    solver = RadialPowerFlowSolver()
    order_book = OrderBook(solver)
    nodes = create_initial_microgrid_nodes()

    # Place Bid (Buyer willing to buy up to Rs 6.00/kWh)
    bid = Order(
        id="ORD-BID-1",
        node_id="node_3",
        node_name="House 3",
        order_type=OrderType.BID,
        quantity_kwh=3.0,
        remaining_kwh=3.0,
        price_inr_per_kwh=6.00,
        created_at_sim_time="10:00 AM",
        status=OrderStatus.OPEN
    )
    order_book.add_order(bid)

    # Place Ask (Seller willing to sell at Rs 4.00/kWh)
    ask = Order(
        id="ORD-ASK-1",
        node_id="node_1",
        node_name="House 1",
        order_type=OrderType.ASK,
        quantity_kwh=3.0,
        remaining_kwh=3.0,
        price_inr_per_kwh=4.00,
        created_at_sim_time="10:00 AM",
        status=OrderStatus.OPEN
    )
    order_book.add_order(ask)

    # Match orders
    trades, updated_nodes = order_book.match_orders(nodes, "10:00 AM")

    assert len(trades) == 1
    trade = trades[0]
    assert trade.quantity_kwh == 3.0
    # Midpoint clearing: (6.00 + 4.00) / 2 = 5.00
    assert trade.clearing_price_inr_per_kwh == 5.00
    assert trade.total_amount_inr == 15.00
    # DISCOM wheeling toll: 3.0 * 0.75 = 2.25
    assert trade.discom_wheeling_fee_inr == 2.25
    assert trade.seller_net_payout_inr == 12.75


def test_prevent_self_trading():
    solver = RadialPowerFlowSolver()
    order_book = OrderBook(solver)
    nodes = create_initial_microgrid_nodes()

    # Same node places both bid and ask
    bid = Order(
        id="ORD-BID-SELF",
        node_id="node_1",
        node_name="House 1",
        order_type=OrderType.BID,
        quantity_kwh=2.0,
        remaining_kwh=2.0,
        price_inr_per_kwh=6.00,
        created_at_sim_time="10:00 AM",
        status=OrderStatus.OPEN
    )
    ask = Order(
        id="ORD-ASK-SELF",
        node_id="node_1",
        node_name="House 1",
        order_type=OrderType.ASK,
        quantity_kwh=2.0,
        remaining_kwh=2.0,
        price_inr_per_kwh=4.00,
        created_at_sim_time="10:00 AM",
        status=OrderStatus.OPEN
    )

    order_book.add_order(bid)
    order_book.add_order(ask)

    trades, _ = order_book.match_orders(nodes, "10:00 AM")
    assert len(trades) == 0  # No self-trades allowed
