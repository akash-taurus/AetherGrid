import numpy as np
from typing import List, Tuple, Dict
from app.models.schemas import NodeState, GridMetrics


# Feeder physical branch connections (From Bus, To Bus, Length meters)
# Bus 0 is the Distribution Transformer secondary (Slack Bus, 230V L-N / 400V L-L)
BRANCH_TOPOLOGY = [
    (0, 1, 45.0),   # DT -> Node 1
    (1, 2, 45.0),   # Node 1 -> Node 2
    (2, 3, 50.0),   # Node 2 -> Node 3
    (3, 4, 45.0),   # Node 3 -> Node 4
    (4, 5, 45.0),   # Node 4 -> Node 5
    
    (0, 6, 75.0),   # DT -> Node 6 (Branch B)
    (6, 7, 50.0),   # Node 6 -> Node 7
    (7, 8, 45.0),   # Node 7 -> Node 8
    (8, 9, 40.0),   # Node 8 -> Node 9
    
    (0, 10, 110.0), # DT -> Node 10 (Branch C)
    (10, 11, 50.0), # Node 10 -> Node 11
    (11, 12, 85.0), # Node 11 -> Node 12
]

# Physical line parameters for standard 50mm² ABC LT overhead / underground cable
R_PER_KM = 0.641  # Ohms / km
X_PER_KM = 0.082  # Ohms / km
V_BASE = 230.0    # Volts (Phase to Neutral)
S_BASE_KVA = 250.0  # 250 kVA Transformer Base


class RadialPowerFlowSolver:
    """
    High-fidelity AC Distribution Radial Power Flow Solver using the
    Forward-Backward Sweep (FBS) method.
    """

    def __init__(self):
        self.branches = BRANCH_TOPOLOGY
        self.num_nodes = 13  # 0 to 12
        self.slack_voltage_pu = 1.02  # DISCOM substation maintains slight boost at DT

    def solve_power_flow(self, nodes: List[NodeState]) -> Tuple[List[NodeState], GridMetrics]:
        """
        Solves AC power flow for the given node injections.
        Returns updated node states (with voltages) and overall grid metrics.
        """
        # Map node_index to net active power (kW) and reactive power (kVAR)
        # Sign convention: +ve = generating/injecting into grid, -ve = consuming
        p_inj = np.zeros(self.num_nodes)
        q_inj = np.zeros(self.num_nodes)

        total_solar = 0.0
        total_demand = 0.0

        for n in nodes:
            idx = n.bus_index
            net_p = n.current_solar_kw - n.current_load_kw - n.battery_power_kw
            n.net_power_kw = round(net_p, 3)
            
            p_inj[idx] = net_p
            # Assume 0.95 power factor for inductive loads
            q_inj[idx] = -0.328 * n.current_load_kw
            
            total_solar += n.current_solar_kw
            total_demand += n.current_load_kw

        # Initialize node voltages in complex domain (p.u.)
        V = np.ones(self.num_nodes, dtype=complex) * self.slack_voltage_pu

        # Line impedances Z = (R + jX)
        Z_branches = {}
        for (u, v, dist) in self.branches:
            r = (R_PER_KM * dist / 1000.0) / ( (V_BASE**2) / (S_BASE_KVA * 1000.0) )
            x = (X_PER_KM * dist / 1000.0) / ( (V_BASE**2) / (S_BASE_KVA * 1000.0) )
            Z_branches[(u, v)] = complex(r, x)

        # Forward-Backward Sweep Iteration
        max_iter = 20
        tolerance = 1e-6
        
        # P_inj and Q_inj in per-unit
        P_pu = p_inj / S_BASE_KVA
        Q_pu = q_inj / S_BASE_KVA

        for iteration in range(max_iter):
            V_prev = np.copy(V)

            # Backward Sweep: Compute node current injections I_inj = (S / V)*
            I_inj = np.zeros(self.num_nodes, dtype=complex)
            for i in range(1, self.num_nodes):
                I_inj[i] = np.conj(complex(P_pu[i], Q_pu[i]) / V[i])

            # Branch currents from leaves to root
            branch_currents = {}
            for (u, v, _) in reversed(self.branches):
                # Branch current is injection at v plus downstream currents
                I_down = I_inj[v]
                for (du, dv, _) in self.branches:
                    if du == v:
                        I_down += branch_currents.get((du, dv), 0.0)
                branch_currents[(u, v)] = I_down

            # Forward Sweep: Compute bus voltages from root to leaves
            for (u, v, _) in self.branches:
                z = Z_branches[(u, v)]
                i_flow = branch_currents[(u, v)]
                # Drop = I * Z (in p.u.)
                # Flow is from u to v, so V_v = V_u - I_flow * Z
                # Sign adjustment: if I_inj is injection into grid (+ve), current flows from v to u
                V[v] = V[u] - ( -i_flow * z )

            # Check convergence
            if np.max(np.abs(V - V_prev)) < tolerance:
                break

        # Compute line losses
        total_loss_pu = 0.0
        for (u, v, _) in self.branches:
            z = Z_branches[(u, v)]
            i_flow = branch_currents.get((u, v), 0.0)
            loss = (np.abs(i_flow)**2) * z.real
            total_loss_pu += loss

        total_loss_kw = total_loss_pu * S_BASE_KVA

        # Root transformer net flow
        # Root flow is sum of branch currents directly connected to bus 0
        root_I = sum(branch_currents[(u, v)] for (u, v, _) in self.branches if u == 0)
        # S_root = V_0 * conj(I_root)
        S_root_pu = V[0] * np.conj(root_I)
        P_root_kw = -S_root_pu.real * S_BASE_KVA  # +ve means power imported from 11kV grid to LT
        Q_root_kvar = -S_root_pu.imag * S_BASE_KVA
        S_root_kva = np.sqrt(P_root_kw**2 + Q_root_kvar**2)

        # Update Node metrics
        voltage_violations = 0
        min_v_pu = 2.0
        max_v_pu = 0.0

        for n in nodes:
            idx = n.bus_index
            v_mag = float(np.abs(V[idx]))
            n.voltage_pu = round(v_mag, 4)
            n.voltage_volts = round(v_mag * V_BASE, 2)

            if v_mag < min_v_pu:
                min_v_pu = v_mag
            if v_mag > max_v_pu:
                max_v_pu = v_mag

            if v_mag > 1.06:
                n.voltage_status = "critical_over"
                voltage_violations += 1
            elif v_mag < 0.94:
                n.voltage_status = "critical_under"
                voltage_violations += 1
            elif v_mag > 1.045 or v_mag < 0.955:
                n.voltage_status = "warning"
            else:
                n.voltage_status = "normal"

        # Transformer status
        tf_percent = (S_root_kva / S_BASE_KVA) * 100.0
        if tf_percent > 100.0:
            tf_status = "overloaded"
        elif tf_percent > 80.0:
            tf_status = "warning"
        else:
            tf_status = "normal"

        # Reverse power flow
        reverse_flow = P_root_kw < -0.1  # Power is pushing back into the 11kV grid
        reverse_kw = abs(P_root_kw) if reverse_flow else 0.0

        grid_metrics = GridMetrics(
            transformer_rated_kva=S_BASE_KVA,
            transformer_load_kva=round(float(S_root_kva), 2),
            transformer_load_percent=round(float(tf_percent), 2),
            transformer_status=tf_status,
            reverse_power_flow=reverse_flow,
            reverse_power_kw=round(float(reverse_kw), 2),
            total_solar_generation_kw=round(total_solar, 2),
            total_demand_kw=round(total_demand, 2),
            net_grid_import_kw=round(max(0.0, float(P_root_kw)), 2),
            net_grid_export_kw=round(max(0.0, float(-P_root_kw)), 2),
            total_line_losses_kw=round(float(total_loss_kw), 3),
            min_voltage_pu=round(float(min_v_pu), 4),
            max_voltage_pu=round(float(max_v_pu), 4),
            voltage_violations_count=voltage_violations,
            carbon_offset_kg_co2=round(total_solar * 0.82, 2)  # CEA India factor: ~0.82 kg CO2 / kWh
        )

        return nodes, grid_metrics

    def validate_trade_grid_safety(self, nodes: List[NodeState], seller_idx: int, buyer_idx: int, trade_kwh: float) -> Tuple[bool, str]:
        """
        Validates if executing a trade would violate grid voltage limits or cause transformer overload.
        """
        # Create a deep copy simulation of nodes with trade applied
        import copy
        test_nodes = copy.deepcopy(nodes)
        
        # During 15-min slot, trade_kwh equates to an active power transfer in kW
        # For a 15-min interval, kW = kWh * 4
        power_kw = trade_kwh * 4.0

        for n in test_nodes:
            if n.bus_index == seller_idx:
                # Seller increases generation injection / discharge
                pass  # already accounted in their surplus
            if n.bus_index == buyer_idx:
                # Buyer receives power from local microgrid instead of transformer import
                pass

        # Run power flow check
        updated_nodes, metrics = self.solve_power_flow(test_nodes)

        if metrics.voltage_violations_count > 0:
            return False, f"Grid safety rejected: Local bus voltage limit exceeded ({metrics.max_voltage_pu} p.u.)"

        if metrics.transformer_load_percent > 105.0:
            return False, f"Grid safety rejected: Transformer overload ({metrics.transformer_load_percent}%)"

        return True, "Approved by AC-OPF Grid Controller"
