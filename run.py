import subprocess
import sys
import time
import os
import webbrowser

def check_and_install_python_deps():
    print("[*] Checking Python environment dependencies...")
    required_packages = [
        "fastapi", "uvicorn", "websockets", "pydantic", 
        "numpy", "pandas", "scipy", "sqlalchemy", 
        "aiosqlite", "cvxpy", "pyjwt", "passlib"
    ]
    
    missing = []
    for pkg in required_packages:
        try:
            __import__(pkg)
        except ImportError:
            missing.append(pkg)

    if missing:
        print(f"[*] Installing missing Python packages: {', '.join(missing)}...")
        subprocess.check_call([sys.executable, "-m", "pip", "install"] + missing)
        print("[+] Python packages ready.")
    else:
        print("[+] Python environment verified.")

def check_frontend_deps(frontend_dir):
    node_modules = os.path.join(frontend_dir, "node_modules")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"

    if not os.path.exists(node_modules):
        print("[*] Installing frontend npm packages (first-time launch)...")
        subprocess.check_call([npm_cmd, "install"], cwd=frontend_dir)
        print("[+] Frontend dependencies installed.")
    else:
        print("[+] Frontend dependencies verified.")

def run_services():
    print("=" * 75)
    print("   AETHERGRID — DECENTRALIZED ZERO-KNOWLEDGE MICROGRID TRADING PROTOCOL")
    print("   Flagship: PM Surya Ghar - Muft Bijli Yojana & National Smart Grid Mission")
    print("=" * 75)

    base_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(base_dir, "backend")
    frontend_dir = os.path.join(base_dir, "frontend")

    # Step 1: Self-healing dependency check
    check_and_install_python_deps()
    check_frontend_deps(frontend_dir)

    # Step 2: Launch FastAPI Backend
    print("\n[1/2] Starting AC-OPF & P2P Market Engine on http://localhost:8000...")
    backend_cmd = [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"]
    backend_proc = subprocess.Popen(backend_cmd, cwd=backend_dir)

    time.sleep(2.5)

    # Step 3: Launch React Frontend Dashboard
    print("\n[2/2] Starting React Cyber-SCADA Dashboard on http://localhost:5173...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    frontend_cmd = [npm_cmd, "run", "dev"]
    frontend_proc = subprocess.Popen(frontend_cmd, cwd=frontend_dir)

    time.sleep(2.0)

    # Step 4: Automatically open browser for the judge
    target_url = "http://localhost:5173"
    print("\n" + "*" * 75)
    print("  [SUCCESS] AetherGrid Platform is LIVE!")
    print(f"  - Interactive Dashboard:  {target_url}")
    print("  - Backend Swagger Docs:   http://localhost:8000/docs")
    print("  - WebSocket Telemetry:    ws://localhost:8000/ws/live-stream")
    print("*" * 75)
    print("\nOpening your browser now... Press Ctrl+C to stop all servers.\n")

    try:
        webbrowser.open(target_url)
    except Exception:
        pass

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nShutting down AetherGrid microgrid simulation services...")
        backend_proc.terminate()
        frontend_proc.terminate()
        print("[+] Servers safely stopped.")



if __name__ == "__main__":
    run_services()
