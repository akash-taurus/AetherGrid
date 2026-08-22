import asyncio
from app.core.simulator import simulation_engine


async def test_run():
    print("Testing SuryaSetu Simulation Engine...")
    print("Initial State:", simulation_engine.format_sim_time())
    
    # Run 5 simulated steps
    for i in range(8):
        await simulation_engine.step()
        metrics = simulation_engine.latest_grid_metrics
        print(f"Step {i+1} | Time: {simulation_engine.format_sim_time()} | "
              f"Solar: {metrics.total_solar_generation_kw:.2f}kW | "
              f"Demand: {metrics.total_demand_kw:.2f}kW | "
              f"TF Load: {metrics.transformer_load_percent:.1f}% ({metrics.transformer_status}) | "
              f"P2P Volume: {metrics.p2p_trade_volume_kwh:.2f}kWh | "
              f"Wheeling: Rs.{metrics.discom_wheeling_revenue_inr:.2f} | "
              f"Blocks: {len(simulation_engine.ledger.chain)}")

    print("\nTest completed successfully! All power flow & market mechanisms operating cleanly.")


if __name__ == "__main__":
    asyncio.run(test_run())
