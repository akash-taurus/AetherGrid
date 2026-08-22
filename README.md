<div align="center">

# ⚡ AetherGrid (एथरग्रिड)
### Decentralized Zero-Knowledge Microgrid Trading & AC-OPF Digital Twin

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)](https://soliditylang.org)
[![Circom 2.0](https://img.shields.io/badge/Circom_zk--SNARKs-FF6B6B?style=for-the-badge)](https://iden3.io/circom)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)

<p align="center">
  <b>Physics-guaranteed peer-to-peer clean energy trading for Indian rooftop solar prosumers.</b><br/>
  <i>Settled via Groth16 zero-knowledge proofs, optimized by AC Optimal Power Flow, and aligned with DISCOM wheeling revenues.</i>
</p>

---

[Key Highlights](#-key-innovations) • [Architecture](#-system-architecture) • [Liquid Glass UI](#-apple-liquid-glass-ui) • [Quick Start](#-quick-start) • [Mathematical Model](#-physics--mathematical-formulation) • [Policy Alignment](#-national-policy-alignment)

---

</div>

## 🌐 National Policy Context

Under the landmark **PM Surya Ghar: Muft Bijli Yojana**, over 1 Crore Indian households are installing rooftop solar PV systems. However, traditional net-metering encounters critical bottlenecks:

```
┌───────────────────────────────────────┬─────────────────────────────────────────────────────────────┐
│ 🔴 The Traditional Grid Problem       │ 🟢 The AetherGrid Solution                                  │
├───────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Prosumers sell surplus at low feed-in │ Autonomous Peer-to-Peer (P2P) Double Auction matches orders │
│ tariffs (~₹2.25/kWh), while neighbors │ at fair midpoint rates (~₹4.50/kWh), saving consumers 44%  │
│ buy power at retail rates (~₹8.00/kWh)│ while prosumers double their clean energy revenue.          │
├───────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Solar noon backfeed causes reverse    │ Real-time AC Optimal Power Flow (Forward-Backward Sweep)     │
│ power flow, transformer overload &    │ continuously enforces 230V ±6% voltage statutory limits     │
│ phase imbalances (PVUR > 2.0%).       │ and prevents distribution transformer degradation.          │
├───────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Public trade records leak private     │ Energy transactions are cryptographically verified with     │
│ household occupancy schedules.        │ Groth16 zk-SNARK zero-knowledge proofs on an audit ledger.  │
├───────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ DISCOMs lose revenue on distributed   │ Automated ₹0.75/kWh wheeling transit toll collected on      │
│ generation self-consumption.          │ every P2P trade, maintaining utility solvency.              │
└───────────────────────────────────────┴─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Key Innovations

### 1. ⚡ AC Optimal Power Flow (AC-OPF) Physics Engine
* **Forward-Backward Sweep (FBS) Solver:** Models low-voltage radial distribution feeders ($V_{base} = 230\text{V}$, $S_{base} = 250\text{ kVA}$) with 50mm² all-aluminum conductor impedances ($R = 0.641\,\Omega/\text{km}, X = 0.082\,\Omega/\text{km}$).
* **3-Phase 4-Wire SCADA Twin:** Real-time unbalanced load flow computation measuring Phase A, B, C voltages, neutral return currents ($I_N$), line losses ($I^2R$), and Phase Voltage Unbalance Rate (PVUR $\le 2.0\%$).

### 2. 📈 Continuous Double Auction & MILP Welfare Clearing
* **Real-time Order Book:** Sub-millisecond matching based on price-time priority with fair midpoint settlement ($P_{\text{clear}} = \frac{P_{\text{bid}} + P_{\text{ask}}}{2}$).
* **Social Welfare Optimization:** Mixed-Integer Linear Programming (MILP) call-auction solver maximizing aggregate prosumer surplus and consumer cost reductions.

### 3. 🛡️ Groth16 Zero-Knowledge Cryptographic Ledger
* **Circom 2.0 Circuits:** Zero-knowledge proof generation (`energy_privacy.circom`) proving energy conservation and valid trading limits without exposing raw 15-minute smart meter load profiles.
* **On-Chain Settlement:** Solidity smart contracts (`EnergyToken.sol`, `P2PEscrowSettlement.sol`) featuring instant atomic settlement and verifiable compliance audits.

### 4. 🤖 Autonomous Prosumer AI Trading Agents
* **Diurnal Solar Forecasting:** Real-time machine learning forecaster predicting 24-hour solar generation curves and household demand profiles.
* **Hands-Free Auto-Bidding:** Automatically posts surplus solar as asks during generation peaks and secures bids when home battery reserves (BESS) deplete.

---

## 🏛️ System Architecture

```mermaid
flowchart TB
    subgraph Microgrid["🏠 415V Low-Voltage Radial Feeder (12 IoT Nodes)"]
        N1["Node 1: Sharma Home<br/>(5kW PV + IoT Meter)"]
        N2["Node 2: Patel Villa<br/>(5kW PV + 5kWh BESS)"]
        N3["Node 3: Verma Store<br/>(10kW Commercial PV)"]
        N4["Node 4: EV Station<br/>(50kW Fast Charger)"]
    end

    subgraph CoreEngine["⚡ AetherGrid Core Engine (FastAPI & Python 3.11)"]
        direction TB
        ACOPF["⚡ AC-OPF Physics Solver<br/>(Forward-Backward Sweep)"]
        Auction["📈 Continuous Double Auction<br/>(MILP Social Welfare Optimizer)"]
        AIAgent["🤖 Autonomous AI Agents<br/>(Diurnal Load & PV Forecaster)"]
        ZKEngine["🛡️ Groth16 zk-SNARK Prover<br/>(Circom 2.0 Circuits)"]
    end

    subgraph Settlement["⛓️ Verifiable Settlement & SCADA"]
        Blockchain["📜 Immutable Blockchain Ledger<br/>(Block Receipts & SHA-256 Merkle Roots)"]
        DISCOM["🏢 DISCOM SCADA Center<br/>(₹0.75/kWh Wheeling Toll & DT Health)"]
    end

    subgraph UI["🎨 Apple Liquid Glass Frontend (React 19 & Vite)"]
        Overview["📊 Executive Overview Dashboard"]
        Prosumer["👤 Citizen Prosumer Terminal"]
        SCADA["🏢 Substation SCADA Twin"]
        Tutorial["🎓 6-Chapter Interactive Story Tour"]
    end

    Microgrid -->|"15-min Telemetry"| CoreEngine
    ACOPF -->|"Voltage Constraints"| Auction
    AIAgent -->|"Auto-Bids & Asks"| Auction
    Auction -->|"Cleared Trades"| ZKEngine
    ZKEngine -->|"Groth16 Proofs"| Blockchain
    Auction -->|"Wheeling Tolls"| DISCOM
    CoreEngine -->|"WebSocket Live Telemetry"| UI
```

---

## 🎨 Apple Liquid Glass UI & Live Animations

AetherGrid combines a custom-designed **Apple Liquid Glass** design system with physics-driven live simulation animations:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ 🌟 LIVE ANIMATION SUITE                                                                     │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Real-Time Radial Feeder Electron Flow:                                                   │
│    • 🟡 Amber Gold Stream: Solar generation & rooftop surplus feed-in                       │
│    • 🟢 Emerald Flow: Cleared peer-to-peer neighborhood power transfers                     │
│    • 🔵 Cyan Stream: Substation import during evening peak hours                            │
│    • ⚡ Dynamic Substation Beacon: Pulses automatically upon reverse power flow detection   │
│                                                                                             │
│ 2. Apple Liquid Glass Optic Refraction:                                                     │
│    • 28px Deep Blur: `backdrop-filter: blur(28px) saturate(190%) contrast(105%)`           │
│    • Specular Highlights: Polished top glass edge (`border-top: 1.5px solid white/95`)      │
│    • Prismatic Caustic Shadows: Indigo and magenta ambient drop dispersion                  │
│                                                                                             │
│ 3. Instant Tactile Mechanical Responsiveness:                                               │
│    • Hardware-accelerated GPU transforms (`will-change: transform`)                         │
│    • 30ms–75ms active click compression (`scale(0.95)`) with instant brightness flash       │
│    • 120ms snappy spring curves for fluid tab navigation and market toggles                 │
│                                                                                             │
│ 4. Continuous Match Settlement Burst:                                                       │
│    • Live trades feed enters with dynamic slide-and-pulse animations on order execution     │
│    • Groth16 zero-knowledge proof verification badges pulse with cryptographically verified  │
│      on-chain confirmations                                                                 │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

* **High-Contrast Dark Architecture:** Designed with solid contrast typography (`#f4f4f5` text on `#09090b` obsidian background) and square geometry (`rounded-sm` / `rounded-md`) to maximize information density without corner clipping.
* **Interactive Guided Story Tour (<kbd>H</kbd>):** 6-chapter guided walkthrough explaining microgrid mechanics, AI auto-trading, double auctions, and zk-SNARKs using simple analogies and directional cues.

---

## 🗺️ Microgrid 12-Node Feeder Topology

| Bus # | Persona / Entity | Generation (kWp) | Storage (BESS) | Peak Load (kW) | Role in Microgrid |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **#1** | **Sharma Household** | 5.0 kW | — | 2.5 kW | Residential Net Seller |
| **#2** | **Verma Residence** | 3.0 kW | — | 3.2 kW | Residential Balanced |
| **#3** | **Patel Villa** | 5.0 kW | 5.0 kWh | 3.0 kW | Prosumer Arbitrageur |
| **#4** | **Gupta Supermarket** | 10.0 kW | — | 8.5 kW | Commercial Day Seller |
| **#5** | **Community EV Fast Charger** | — | — | 22.0 kW | High-Demand Buyer |
| **#6** | **Mehta Household** | 4.0 kW | — | 2.0 kW | Residential Net Seller |
| **#7** | **Singh Bakery** | 6.0 kW | — | 7.0 kW | Commercial Prosumer |
| **#8** | **Reddy Residence** | — | — | 3.5 kW | Pure Consumer |
| **#9** | **Joshi Clinic** | 8.0 kW | 10.0 kWh | 6.0 kW | Critical Health Node |
| **#10** | **Primary School** | 12.0 kW | — | 4.0 kW | Major Daytime Exporter |
| **#11** | **Khan Apartment Complex**| — | — | 14.0 kW | Multi-Family Consumer |
| **#12** | **Neighborhood Battery Hub**| — | 25.0 kWh | 10.0 kW | Grid Buffer & Peak Shaver |

---

## 📐 Physics & Mathematical Formulation

### 1. Forward-Backward Sweep AC Power Flow
At each iteration $k$ for branch connecting bus $i$ and bus $j$:

$$\text{Backward Current Summation: } I_{ij}^{(k)} = \left( \frac{S_j}{V_j^{(k-1)}} \right)^* + \sum_{m \in \Omega_j} I_{jm}^{(k)}$$

$$\text{Forward Voltage Update: } V_j^{(k)} = V_i^{(k)} - I_{ij}^{(k)} \cdot (R_{ij} + jX_{ij})$$

### 2. Phase Voltage Unbalance Rate (PVUR)
Enforced strictly below the statutory 2.0% IEEE limit:

$$\text{PVUR (\%)} = \frac{\max\left( |V_a - V_{avg}|, |V_b - V_{avg}|, |V_c - V_{avg}| \right)}{V_{avg}} \times 100 \le 2.0\%$$

### 3. Continuous Double Auction Midpoint Settlement
$$\text{Matched Price: } P_{\text{trade}} = \frac{P_{\text{bid}} + P_{\text{ask}}}{2}$$

$$\text{DISCOM Wheeling Toll: } T_{\text{discom}} = E_{\text{trade}} \times \text{₹}0.75/\text{kWh}$$

$$\text{Social Welfare: } W = \sum_{b \in \mathcal{B}} (P_b - P_{\text{trade}}) \cdot q_b + \sum_{a \in \mathcal{A}} (P_{\text{trade}} - P_a) \cdot q_a + T_{\text{discom}}$$

---

## ⚡ Quick Start

### Prerequisites
* **Python 3.10+** (with `pip`)
* **Node.js 18+** (with `npm`)

### 1-Click Launch (Recommended)
Clone the repository and run the unified launcher script:

```bash
# Clone the repository
git clone https://github.com/akash-taurus/AetherGrid.git
cd AetherGrid

# Start both FastAPI backend & Vite React frontend
python run.py
```

### Manual Service Start

```bash
# Terminal 1: Backend
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

### Endpoints
* **Web Application:** `http://localhost:5173`
* **Interactive OpenAPI Docs (Swagger):** `http://localhost:8000/docs`
* **Live WebSocket Telemetry:** `ws://localhost:8000/ws/live-stream`

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :---: | :--- |
| <kbd>1</kbd> | Switch to **Executive Overview Dashboard** |
| <kbd>2</kbd> | Switch to **Citizen Prosumer Terminal** |
| <kbd>3</kbd> | Switch to **DISCOM Substation SCADA** |
| <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> | Open **Liquid Glass Command Palette** |
| <kbd>H</kbd> / <kbd>?</kbd> | Launch **6-Chapter Interactive Story Tour** |
| <kbd>Space</kbd> | Play / Pause 24-Hour Simulation Engine |
| <kbd>S</kbd> / <kbd>→</kbd> | Step Time Forward (+15 Simulated Minutes) |
| <kbd>R</kbd> | Reset Simulation Clock (Day 1, 06:00 AM) |
| <kbd>M</kbd> | Trigger Instant Continuous Double Auction Match |

---

## 🏛️ National Policy Alignment

* ☀️ **PM Surya Ghar: Muft Bijli Yojana** — Direct alignment with national rooftop solar deployment goals by boosting prosumer return-on-investment.
* 🔌 **Revamped Distribution Sector Scheme (RDSS)** — Enhances DISCOM financial viability via automated ₹0.75/kWh wheeling fees without capital infrastructure expenditure.
* 🌐 **National Smart Grid Mission (NSGM)** — Implements standards-compliant smart meter data integration and low-voltage distribution automation.

---

## 📜 License
This project is open-source and available under the **MIT License**.
Built with ❤️ for Open Innovation, Smart Grid Research, and Clean Energy Democratization.
