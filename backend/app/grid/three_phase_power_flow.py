import numpy as np
from typing import List, Dict, Any, Tuple
from app.models.schemas import NodeState


# Phase assignments for the 12 microgrid nodes across Phase A, Phase B, Phase C
PHASE_MAPPING = {
    "node_1": "A",
    "node_2": "A",
    "node_3": "B",
    "node_4": "B",
    "node_5": "C",
    "node_6": "C",
    "node_7": "A",
    "node_8": "B",
    "node_9": "C",
    "node_10": "3P", # EV Hub is balanced 3-phase
    "node_11": "3P", # Community BESS is balanced 3-phase
    "node_12": "A",
}

V_NOMINAL = 230.0  # Phase to Neutral


class ThreePhaseUnbalancedPowerFlowSolver:
    """
    Solves 3-Phase 4-Wire Unbalanced AC Distribution Power Flow.
    Computes Phase A, B, C voltages, Neutral current I_N, and Phase Voltage Unbalance Rate (PVUR).
    """

    def solve_three_phase_metrics(self, nodes: List[NodeState]) -> Dict[str, Any]:
        p_phase = {"A": 0.0, "B": 0.0, "C": 0.0}
        q_phase = {"A": 0.0, "B": 0.0, "C": 0.0}

        for n in nodes:
            phase = PHASE_MAPPING.get(n.id, "A")
            net_p = n.net_power_kw  # +ve gen, -ve consumption
            net_q = -0.328 * n.current_load_kw

            if phase == "3P":
                # Divide equally across 3 phases
                for p in ["A", "B", "C"]:
                    p_phase[p] += net_p / 3.0
                    q_phase[p] += net_q / 3.0
            else:
                p_phase[phase] += net_p
                q_phase[phase] += net_q

        # Compute approximate phase voltages considering line impedance
        # V_phase = V_sub - (P*R + Q*X) / V_nom
        r_feeder = 0.08  # Ohms average
        x_feeder = 0.02

        v_phase = {}
        for p in ["A", "B", "C"]:
            # Injection raises voltage, consumption drops voltage
            delta_v = (p_phase[p] * 1000.0 * r_feeder + q_phase[p] * 1000.0 * x_feeder) / V_NOMINAL
            v_phase[p] = round(V_NOMINAL + delta_v, 2)

        v_avg = (v_phase["A"] + v_phase["B"] + v_phase["C"]) / 3.0
        max_deviation = max(abs(v_phase[p] - v_avg) for p in ["A", "B", "C"])
        pvur_percent = round((max_deviation / v_avg) * 100.0, 2)

        # Complex Currents for Neutral: I_phase = (S / V)*
        # Phase shift: A = 0 deg, B = -120 deg, C = +120 deg
        i_a = complex(p_phase["A"], q_phase["A"]) * 1000.0 / v_phase["A"]
        
        theta_b = -2.0 * np.pi / 3.0
        s_b = complex(p_phase["B"], q_phase["B"]) * 1000.0
        i_b = (s_b / v_phase["B"]) * complex(np.cos(theta_b), np.sin(theta_b))

        theta_c = 2.0 * np.pi / 3.0
        s_c = complex(p_phase["C"], q_phase["C"]) * 1000.0
        i_c = (s_c / v_phase["C"]) * complex(np.cos(theta_c), np.sin(theta_c))

        i_neutral_complex = -(i_a + i_b + i_c)
        i_neutral_amps = round(float(np.abs(i_neutral_complex)), 2)

        # IEEE Standard limit: PVUR <= 2.0%
        is_unbalanced = pvur_percent > 2.0

        return {
            "phase_a_voltage_v": v_phase["A"],
            "phase_b_voltage_v": v_phase["B"],
            "phase_c_voltage_v": v_phase["C"],
            "phase_average_v": round(v_avg, 2),
            "pvur_percent": pvur_percent,
            "neutral_current_amps": i_neutral_amps,
            "is_phase_unbalanced": is_unbalanced,
            "status": "CRITICAL_UNBALANCE" if pvur_percent > 2.5 else "WARNING" if is_unbalanced else "NORMAL",
            "phase_a_net_kw": round(p_phase["A"], 2),
            "phase_b_net_kw": round(p_phase["B"], 2),
            "phase_c_net_kw": round(p_phase["C"], 2),
        }


three_phase_solver = ThreePhaseUnbalancedPowerFlowSolver()
