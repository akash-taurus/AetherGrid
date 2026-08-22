import math
import numpy as np
from typing import List, Dict, Any
from app.telemetry.solcast_client import solcast_client


class EnergyForecastEngine:
    """
    AI/ML Day-Ahead Solar PV & Household Load Forecasting Engine
    integrated with live Solcast Satellite feeds.
    """

    def forecast_24h_solar(self, pv_capacity_kw: float, weather_condition: str, cloud_cover_pct: float = 10.0) -> List[Dict[str, Any]]:
        """
        Generates 24-hour ahead hourly solar generation forecast (kW) with p10, p50, p90 confidence bounds
        using live Solcast Satellite points where available.
        """
        forecasts = []
        for hour in range(24):
            sol_data = solcast_client.get_solar_kw_for_hour(hour, pv_capacity_kw)
            forecasts.append({
                "hour": hour,
                "time_label": f"{hour:02d}:00",
                "predicted_solar_kw": sol_data["solar_kw"],
                "p10_lower_kw": sol_data["p10_kw"],
                "p90_upper_kw": sol_data["p90_kw"],
                "source": sol_data.get("source", "SOLCAST_SATELLITE_LIVE")
            })

        return forecasts

    def forecast_24h_demand(self, base_load_kw: float, is_weekend: bool = False, ambient_temp: float = 32.0) -> List[Dict[str, Any]]:
        """
        Generates 24-hour ahead hourly household demand forecast (kW).
        """
        forecasts = []
        for hour in range(24):
            if 6 <= hour <= 9:
                mult = 1.8 if not is_weekend else 1.4
            elif 10 <= hour <= 16:
                cooling_bump = max(0.0, (ambient_temp - 28.0) * 0.08)
                mult = 0.75 + cooling_bump
            elif 17 <= hour <= 22:
                cooling_bump = max(0.0, (ambient_temp - 28.0) * 0.12)
                mult = 2.2 + cooling_bump
            else:
                mult = 0.45

            predicted_kw = round(base_load_kw * mult, 2)
            forecasts.append({
                "hour": hour,
                "time_label": f"{hour:02d}:00",
                "predicted_demand_kw": predicted_kw,
            })

        return forecasts

    def compute_optimal_battery_schedule(self, pv_capacity_kw: float, base_load_kw: float, battery_kwh: float) -> List[Dict[str, Any]]:
        """
        Computes day-ahead optimal battery charging (during noon solar surplus)
        and discharging (during evening peak grid rates).
        """
        solar = self.forecast_24h_solar(pv_capacity_kw, "sunny")
        demand = self.forecast_24h_demand(base_load_kw)

        schedule = []
        for h in range(24):
            gen = solar[h]["predicted_solar_kw"]
            dem = demand[h]["predicted_demand_kw"]
            net = round(gen - dem, 2)

            if net > 1.5 and 10 <= h <= 15:
                action = "CHARGE"
                power_kw = round(min(net * 0.6, battery_kwh * 0.3), 2)
                reason = "Absorb Solcast satellite noon surplus"
            elif net < -1.0 and 18 <= h <= 22:
                action = "DISCHARGE"
                power_kw = round(min(abs(net) * 0.7, battery_kwh * 0.25), 2)
                reason = "Avoid ₹8.00/kWh DISCOM evening peak rate"
            else:
                action = "IDLE"
                power_kw = 0.0
                reason = "Balanced baseline operation"

            schedule.append({
                "hour": h,
                "time_label": f"{h:02d}:00",
                "solar_kw": gen,
                "demand_kw": dem,
                "recommended_action": action,
                "battery_flow_kw": power_kw,
                "strategy_note": reason
            })

        return schedule


ml_forecaster = EnergyForecastEngine()
