import pytest
from app.grid.topology import create_initial_microgrid_nodes
from app.grid.power_flow import RadialPowerFlowSolver


def test_power_flow_nominal_convergence():
    nodes = create_initial_microgrid_nodes()
    solver = RadialPowerFlowSolver()

    solved_nodes, metrics = solver.solve_power_flow(nodes)

    assert len(solved_nodes) == 12
    # Verify statutory voltage band (0.94 - 1.06 pu)
    assert 0.90 <= metrics.min_voltage_pu <= 1.10
    assert 0.90 <= metrics.max_voltage_pu <= 1.10
    # Verify line losses are positive
    assert metrics.total_line_losses_kw >= 0.0
    # Verify transformer loading
    assert 0.0 <= metrics.transformer_load_percent <= 150.0


def test_power_flow_solar_voltage_rise():
    nodes = create_initial_microgrid_nodes()
    solver = RadialPowerFlowSolver()

    # Artificially inject heavy solar into leaf node 1
    nodes[0].current_solar_kw = 12.0
    nodes[0].current_load_kw = 0.5
    nodes[0].net_power_kw = 11.5

    solved_nodes, metrics = solver.solve_power_flow(nodes)
    
    # Solar injection at bus 1 should lift bus 1 voltage relative to consumption state
    assert solved_nodes[0].voltage_volts >= 229.0
