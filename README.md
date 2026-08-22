# AetherGrid
### Decentralized Zero-Knowledge Microgrid Trading & AC-OPF Digital Twin

> **Flagship Government Alignment:**
> - **PM Surya Ghar: Muft Bijli Yojana** (Ministry of New and Renewable Energy)
> - **National Smart Grid Mission (NSGM)** & **Revamped Distribution Sector Scheme (RDSS)** (Ministry of Power)

---

## ⚡ The Problem & Context
Under the **PM Surya Ghar** scheme, over 1 Crore Indian households are installing rooftop solar systems. However, traditional net-metering presents critical limitations:
1. **Unfavorable Economics:** Prosumers sell excess solar to the DISCOM at a low feed-in tariff (~₹2.25/kWh), while neighboring consumers buy electricity at high retail rates (~₹8.00/kWh).
2. **Distribution Transformer (DT) Stress:** Simultaneous solar feed-in at solar noon creates reverse power flow, localized voltage swells (> 1.06 p.u.), and phase imbalances.
3. **P2P Energy Trading Bottleneck:** Treating electricity trades like simple financial assets causes grid trips because power transfer must strictly obey **Kirchhoff's Laws**.

---

## 🚀 AetherGrid Architecture & Role-Based UI
AetherGrid combines an **AC Optimal Power Flow (AC-OPF) Physics Engine** with a **Continuous Double Auction (CDA) Market**, **Mixed-Integer Social Welfare Clearing**, and a **Zero-Knowledge Cryptographic Settlement Ledger**:

```
+------------------------------------------------------------------------------+
| TOP BAR: Logo • Mode Tabs [1:Overview] [2:Prosumer] [3:Operator] • Clock/Play|
+------------------------------------------------------------------------------+
| [Mode 1: Overview Mode]                                                      |
|   - Executive KPI Ribbon (Solar, Demand, DT Loading %, Wheeling Toll, CO2)   |
|   - 415V Feeder Health Summary + Market Pulse & Spread Meter                 |
|   - Compact Single-Line Live Trade Ticker with CSV Export                    |
|                                                                              |
| [Mode 2: Prosumer Mode]                                                      |
|   - Citizen Prosumer Terminal (PV, Demand, Battery SOC, Wallet Balances)     |
|   - AI 24-Hour Predictive Solar & Demand Curve (Recharts)                    |
|   - Autonomous AI Trading Agent Auto-Bidding Toggle                          |
|   - Collapsible Manual Order Placement Drawer                                |
|   - Continuous Double Auction (CDA) Order Book with Depth Bars               |
|                                                                              |
| [Mode 3: Operator Mode]                                                      |
|   - 415V SCADA Feeder Topology Map (Branch A, B, C filter tabs)              |
|   - 3-Phase 4-Wire Unbalance SCADA Meter (Va, Vb, Vc, In, PVUR %)            |
|   - Substation 250 kVA Transformer Gauge & Reverse Flow Export Alert         |
|   - DISCOM Command Center (Wheeling Toll, Line Losses, Voltage Envelope)     |
|   - Blockchain Explorer with Groth16 zk-Proof Receipts                       |
+------------------------------------------------------------------------------+
```

---

## ⌨️ Keyboard Shortcuts
- **`1`**: Switch to **Overview Mode**
- **`2`**: Switch to **Prosumer Trading Mode**
- **`3`**: Switch to **DISCOM Operator SCADA Mode**
- **`Space`**: Play / Pause Simulation
- **`→` or `s`**: Step Forward +15 Simulated Minutes

---

## 🔬 Core Technical Highlights

### 1. High-Fidelity AC Radial Power Flow Solver (`backend/app/grid/power_flow.py`)
- Models a 12-node low-voltage distribution network ($V_{base} = 230\text{V}$, $S_{base} = 250\text{ kVA}$) using standard 50mm² ABC conductor impedances ($R = 0.641\,\Omega/\text{km}, X = 0.082\,\Omega/\text{km}$).
- Implements the iterative **Forward-Backward Sweep (FBS)** method computing complex bus voltages $V_i = |V_i|\angle\theta$, branch currents $I_{ij}$, line losses $I^2R$, and transformer loading % in real time.
- Statutory limits enforced: $230\text{V} \pm 6\%$ ($0.94\text{ p.u.} - 1.06\text{ p.u.}$).

### 2. Continuous Double Auction & MILP Market Optimization (`backend/app/market/`)
- Order matching based on price-time priority with midpoint clearing:
  $$P_{\text{clear}} = \frac{P_{\text{bid}} + P_{\text{ask}}}{2}$$
- **1-Click Periodic Call Auction:** Solves Mixed-Integer Linear Program (HiGHS) to maximize total consumer and producer social welfare across the feeder.
- **Win-Win Tariff Distribution:**
  - DISCOM receives a mandatory **₹0.75/kWh wheeling fee** per P2P trade.
  - Prosumers earn **₹3.80 - ₹6.50/kWh** (significantly higher than ₹2.25 feed-in tariff).
  - Consumers save **₹1.50 - ₹3.00/kWh** (compared to standard ₹8.00 retail tariff).

### 3. Cryptographic Energy Ledger & zk-SNARK Receipts (`backend/app/ledger/` & `backend/circuits/`)
- Immutable block generation chaining SHA-256 hashes, previous block headers, transaction count, and Merkle tree roots.
- Zero-knowledge proof validation (`VERIFIED_VALID_GROTH16`) ensuring consumer privacy without exposing raw smart-meter time-series load curves.
- Smart contracts in Solidity: `EnergyToken.sol` & `P2PEscrowSettlement.sol`.

---

## 🛠️ Quick Start Guide

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

### Launch Everything:
```bash
python run.py
```

*Interactive Frontend:* `http://localhost:5173`  
*API Swagger Docs:* `http://localhost:8000/docs`  
*WebSocket Stream:* `ws://localhost:8000/ws/live-stream`

---

## 📜 License
MIT License. Built for Open Innovation & National Hackathons.
