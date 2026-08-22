import math
import random
from typing import List, Tuple
from app.models.schemas import NodeState, WeatherCondition
from app.telemetry.solcast_client import solcast_client
from app.telemetry.ausgrid_loader import ausgrid_loader


class TelemetryProfileGenerator:
    """
    Generates or streams node telemetry.
    Supports 3 modes:
    1. 'ausgrid_real_csv' (100% Real empirical data from 2012-2013 Ausgrid smart meters)
    2. 'solcast_satellite' (Live Solcast satellite rooftop feed)
    3. 'ashrae_model' (Analytical clear-sky irradiance bell curves)
    """

    def __init__(self):
        self.telemetry_source: str = "solcast_satellite" if solcast_client.api_key else "ausgrid_real_csv"

    def set_source(self, source: str):
        if source in ["ausgrid_real_csv", "solcast_satellite", "ashrae_model"]:
            self.telemetry_source = source

    def calculate_solar_irradiance(
        self, 
        hour: int, 
        minute: int, 
        weather: WeatherCondition
    ) -> Tuple[float, float]:
        """
        Returns solar irradiance (W/m^2) and ambient temperature (Celsius).
        """
        # Base ASHRAE Clear Sky Model
        time_decimal = hour + minute / 60.0

        if 6.0 <= time_decimal <= 18.0:
            # Solar zenith angle approximation (sunrise ~6 AM, peak ~12 PM, sunset ~6 PM)
            solar_zenith_rad = ((time_decimal - 6.0) / 12.0) * math.pi
            base_irradiance = 1000.0 * math.sin(solar_zenith_rad) ** 1.2
        else:
            base_irradiance = 0.0

        # Weather attenuation factor
        weather_factors = {
            WeatherCondition.SUNNY: (1.0, 0.03),
            WeatherCondition.PARTLY_CLOUDY: (0.75, 0.12),
            WeatherCondition.OVERCAST: (0.35, 0.08),
            WeatherCondition.RAINY: (0.15, 0.05)
        }
        factor, variance = weather_factors.get(weather, (1.0, 0.0))

        # Add stochastic cloud noise
        stochastic_noise = random.gauss(0, variance)
        actual_factor = max(0.05, factor + stochastic_noise)
        irradiance_w_m2 = round(base_irradiance * actual_factor, 1)

        # Ambient temperature curve
        base_temp = 28.0 + 8.0 * math.sin(((time_decimal - 8.0) / 16.0) * math.pi)
        ambient_temp = round(base_temp + random.uniform(-0.5, 0.5), 1)

        return irradiance_w_m2, ambient_temp

    def update_node_telemetry(
        self,
        nodes: List[NodeState],
        hour: int,
        minute: int,
        weather: WeatherCondition,
        solar_irradiance_w_m2: float,
        date_index: int = 0
    ) -> List[NodeState]:
        """
        Updates physical solar generation and household load for all 12 microgrid nodes.
        """
        for idx, node in enumerate(nodes):
            cust_id = idx + 1

            if self.telemetry_source == "ausgrid_real_csv" and ausgrid_loader.is_loaded:
                # 100% Real Empirical Ausgrid CSV reading
                reading = ausgrid_loader.get_real_telemetry_for_tick(
                    customer_id=cust_id, hour=hour, minute=minute, date_index=date_index
                )
                if node.solar_capacity_kw > 0:
                    node.current_solar_kw = reading["solar_kw"]
                else:
                    node.current_solar_kw = 0.0
                node.current_load_kw = reading["load_kw"]

            elif self.telemetry_source == "solcast_satellite":
                # Real Solcast Satellite Solar Feed
                sol_info = solcast_client.get_solar_kw_for_hour(hour, node.solar_capacity_kw)
                node.current_solar_kw = sol_info["solar_kw"]
                # Residential load
                node.current_load_kw = self._calc_synthetic_load(node, hour, minute)

            else:
                # ASHRAE Analytical model
                if node.solar_capacity_kw > 0:
                    pv_eff = 0.18 * 0.90
                    panel_area = (node.solar_capacity_kw * 1000.0) / (1000.0 * 0.18)
                    solar_output = (solar_irradiance_w_m2 * panel_area * pv_eff) / 1000.0
                    node.current_solar_kw = round(max(0.0, solar_output), 2)
                else:
                    node.current_solar_kw = 0.0

                node.current_load_kw = self._calc_synthetic_load(node, hour, minute)

            # Battery storage management & net flow
            self._update_battery_and_net_flow(node)

        return nodes

    def _calc_synthetic_load(self, node: NodeState, hour: int, minute: int) -> float:
        if 7 <= hour <= 9:
            mult = 1.8
        elif 10 <= hour <= 16:
            mult = 0.75
        elif 18 <= hour <= 22:
            mult = 2.2
        else:
            mult = 0.45
        return round(max(0.1, node.base_load_kw * mult * random.uniform(0.95, 1.05)), 2)

    def _update_battery_and_net_flow(self, node: NodeState):
        gross_net = round(node.current_solar_kw - node.current_load_kw, 2)

        if node.battery_capacity_kwh > 0:
            if gross_net > 0.5 and node.battery_soc_percent < 95.0:
                charge_power = min(gross_net * 0.5, 2.5)
                node.battery_power_kw = round(charge_power, 2)
                node.battery_soc_percent = min(100.0, round(node.battery_soc_percent + (charge_power * 0.25 / node.battery_capacity_kwh) * 100.0, 1))
                net_export = gross_net - charge_power
            elif gross_net < -0.5 and node.battery_soc_percent > 20.0:
                discharge_power = min(abs(gross_net) * 0.7, 2.5)
                node.battery_power_kw = round(-discharge_power, 2)
                node.battery_soc_percent = max(0.0, round(node.battery_soc_percent - (discharge_power * 0.25 / node.battery_capacity_kwh) * 100.0, 1))
                net_export = gross_net + discharge_power
            else:
                node.battery_power_kw = 0.0
                net_export = gross_net
        else:
            node.battery_power_kw = 0.0
            net_export = gross_net

        node.net_power_kw = round(net_export, 2)
        if node.net_power_kw > 0.05:
            node.energy_tokens = round(node.energy_tokens + node.net_power_kw * 0.25, 2)
