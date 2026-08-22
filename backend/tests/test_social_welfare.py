import pytest
from app.models.schemas import Order, OrderType, OrderStatus
from app.grid.topology import create_initial_microgrid_nodes
from app.market.social_welfare_optimizer import social_welfare_optimizer


def test_milp_social_welfare_optimization():
    nodes = create_initial_microgrid_nodes()

    # Bids
    bid1 = Order(id="B1", node_id="node_3", node_name="House 3", order_type=OrderType.BID, quantity_kwh=5.0, remaining_kwh=5.0, price_inr_per_kwh=6.50, created_at_sim_time="10:00 AM", status=OrderStatus.OPEN)
    bid2 = Order(id="B2", node_id="node_5", node_name="House 5", order_type=OrderType.BID, quantity_kwh=3.0, remaining_kwh=3.0, price_inr_per_kwh=5.50, created_at_sim_time="10:00 AM", status=OrderStatus.OPEN)

    # Asks
    ask1 = Order(id="A1", node_id="node_1", node_name="House 1", order_type=OrderType.ASK, quantity_kwh=4.0, remaining_kwh=4.0, price_inr_per_kwh=3.50, created_at_sim_time="10:00 AM", status=OrderStatus.OPEN)
    ask2 = Order(id="A2", node_id="node_2", node_name="House 2", order_type=OrderType.ASK, quantity_kwh=4.0, remaining_kwh=4.0, price_inr_per_kwh=4.50, created_at_sim_time="10:00 AM", status=OrderStatus.OPEN)

    trades, welfare = social_welfare_optimizer.clear_periodic_call_auction(
        [bid1, bid2], [ask1, ask2], nodes, "10:00 AM", transformer_headroom_kwh=50.0
    )

    assert len(trades) >= 1
    assert welfare > 0.0  # Positive social welfare gain
    # Check total cleared volume does not exceed available supply or demand
    total_qty = sum(t.quantity_kwh for t in trades)
    assert total_qty <= 8.0
