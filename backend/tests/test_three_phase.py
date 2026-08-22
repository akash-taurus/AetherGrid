import pytest
from app.grid.topology import create_initial_microgrid_nodes
from app.grid.three_phase_power_flow import three_phase_solver


def test_three_phase_unbalance_calculation():
    nodes = create_initial_microgrid_nodes()

    res = three_phase_solver.solve_three_phase_metrics(nodes)

    assert "phase_a_voltage_v" in res
    assert "phase_b_voltage_v" in res
    assert "phase_c_voltage_v" in res
    assert "pvur_percent" in res
    assert "neutral_current_amps" in res

    # Phase voltage bounds (around 230V nominal)
    assert 200.0 <= res["phase_a_voltage_v"] <= 260.0
    assert 200.0 <= res["phase_b_voltage_v"] <= 260.0
    assert 200.0 <= res["phase_c_voltage_v"] <= 260.0

    # Neutral current must be >= 0
    assert res["neutral_current_amps"] >= 0.0
    assert res["pvur_percent"] >= 0.0
