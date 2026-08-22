# ⚡ AetherGrid – Judge Quick-Start & Evaluation Guide
### Decentralized Zero-Knowledge Microgrid Trading & AC Power Flow Digital Twin
**Flagship Alignment:** *PM Surya Ghar: Muft Bijli Yojana & National Smart Grid Mission (NSGM)*

---

## 🚀 1-Step Zero-Configuration Launch
Open a terminal in the project root directory and run:

```bash
python run.py
```

*That's it!* The launcher will:
1. Auto-verify and install any missing Python / Node packages.
2. Launch the FastAPI AC-OPF backend and the React Digital Twin dashboard.
3. Automatically open your browser at **`http://localhost:5173`** with pre-seeded realistic microgrid data.

---

## 🧭 2-Minute Guided Evaluation Tour for Judges

### Step 1: Executive Overview Mode (Press `1` on Keyboard)
* **What you see:** High-level summary of the 415V microgrid (12 smart nodes, 250 kVA distribution transformer, cumulative solar generation, and accumulated DISCOM wheeling toll).
* **Try this:** Notice the **Live Single-Line Trade Ticker** at the bottom. Click **`History`** to inspect the full settlement audit log and download a **`CSV Export`**.

---

### Step 2: Prosumer Trading Terminal (Press `2` on Keyboard)
* **What you see:** Citizen-centric view for prosumers (e.g. *Sharma Villa* or *Verma Residence*).
* **Try this:**
  1. Click **`AI 24h Curve`** to view the interactive **24-Hour Solar & Demand Forecast Chart** and the AI Battery Charging/Discharging dispatch schedule.
  2. Notice the **`AI Auto-Trader: Active`** badge. The autonomous agent is continuously bidding on behalf of the household.
  3. Click **`Manual Order Placement`** to place a custom Buy Bid or Sell Ask into the Continuous Double Auction (CDA) order book.

---

### Step 3: Run Mixed-Integer Linear Programming (MILP) Auction
* **Try this:** In the top navigation bar, click **`Run MILP Auction`**.
* **What happens:** The backend executes a **Periodic Call Auction** using Mixed-Integer Linear Programming (HiGHS optimizer) to simultaneously clear all open orders and **maximize total social welfare**.

---

### Step 4: DISCOM Operator SCADA Feeder Map (Press `3` on Keyboard)
* **What you see:** Complete electrical digital twin of the 11kV/415V distribution network.
* **Try this:**
  1. **Branch Tabs:** Switch between `All Branches`, `Branch A (Residential)`, `Branch B (Commercial)`, and `Branch C (EV & Storage)`.
  2. **AC-OPF Voltage Badges:** Inspect node bus voltages ($230\text{V} \pm 6\%$) and notice the color status (Green = Normal, Yellow = Warning, Red = Over-voltage alert).
  3. **3-Phase 4-Wire Unbalance Meter:** Check Phase A ($L_1$), Phase B ($L_2$), Phase C ($L_3$) voltages, Neutral current ($I_N$), and Phase Voltage Unbalance Rate (PVUR %).
  4. **Blockchain & zk-SNARK Explorer:** Scroll to the bottom to inspect immutable blocks with SHA-256 Merkle roots and `VERIFIED_VALID_GROTH16` zero-knowledge privacy badges.
  5. Click **`Export Audit`** to download a formatted DISCOM technical grid audit text report.

---

### Step 5: Weather & Simulation Controls
* **Try this:** In the top navigation bar, toggle the weather between **Sunny**, **Partly Cloudy**, **Overcast**, and **Rainy**. Watch the real-time solar irradiance curves, node voltages, and market prices adjust dynamically!
* **Speed Control:** Click `5x`, `15x`, or `60x` to fast-forward through an entire 24-hour day in seconds.

---

## ⌨️ Keyboard Shortcuts Reference
* `1` → Switch to **Overview Mode**
* `2` → Switch to **Prosumer Mode**
* `3` → Switch to **DISCOM Operator Mode**
* `Space` → Pause / Play simulation
* `→` or `s` → Step forward (+15 simulated minutes)

---

## 🔬 Core Engineering Highlights (For Technical Questions)
* **AC Radial Power Flow:** Implemented via **Forward-Backward Sweep (FBS)** algorithm in Python (`backend/app/grid/power_flow.py`).
* **Physics Gatekeeper:** Validates AC-OPF voltage and transformer loading constraints *before* matching P2P trades.
* **Smart Contracts & ZK Circuits:** Solidity contracts (`EnergyToken.sol`, `P2PEscrowSettlement.sol`) and Circom zk-SNARK template (`energy_privacy.circom`).
* **Persistent Database:** Async SQLite database (`suryasetu.db`) preserving historical wallets, trades, and time-series telemetry.
