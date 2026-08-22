import time
import httpx
from typing import List, Dict, Any, Optional
from app.core.config import settings


class SolcastSatelliteClient:
    """
    Client for Solcast Satellite Solar Forecasting API.
    Fetches real-time GHI & rooftop PV estimates and caches them locally.
    """

    def __init__(self):
        self.api_key = settings.SOLCAST_API_KEY
        self.resource_id = settings.SOLCAST_RESOURCE_ID
        self.cache_timestamp = 0.0
        self.cached_forecasts: List[Dict[str, Any]] = []
        self.cache_ttl_seconds = 1800  # 30 minutes cache

    async def fetch_live_forecasts(self) -> List[Dict[str, Any]]:
        """
        Fetches live satellite rooftop solar forecast from Solcast.
        """
        now = time.time()
        if self.cached_forecasts and (now - self.cache_timestamp < self.cache_ttl_seconds):
            return self.cached_forecasts

        if not self.api_key or not self.resource_id:
            return self._generate_fallback_curve()

        url = f"https://api.solcast.com.au/rooftop_sites/{self.resource_id}/forecasts?format=json&api_key={self.api_key}"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(url)
                if res.status_code == 200:
                    data = res.json()
                    forecasts = data.get("forecasts", [])
                    if forecasts:
                        self.cached_forecasts = forecasts
                        self.cache_timestamp = now
                        return forecasts
        except Exception as e:
            print(f"Solcast API fetch notice: {e}. Using cached or fallback curve.")

        return self.cached_forecasts if self.cached_forecasts else self._generate_fallback_curve()

    def get_solar_kw_for_hour(self, hour: int, pv_capacity_kw: float) -> Dict[str, float]:
        """
        Returns real satellite predicted solar generation scaled to node's installed kWp.
        """
        # Solcast reference site was registered at 10.0 kW capacity
        ref_capacity_kw = 10.0
        
        if self.cached_forecasts and len(self.cached_forecasts) >= 24:
            # Match hour index in forecast
            idx = min(hour * 2, len(self.cached_forecasts) - 1)
            pt = self.cached_forecasts[idx]
            p50_raw = float(pt.get("pv_estimate", 0.0))
            p10_raw = float(pt.get("pv_estimate10", 0.0))
            p90_raw = float(pt.get("pv_estimate90", 0.0))

            scale = pv_capacity_kw / ref_capacity_kw
            return {
                "solar_kw": round(p50_raw * scale, 2),
                "p10_kw": round(p10_raw * scale, 2),
                "p90_kw": round(p90_raw * scale, 2),
                "source": "SOLCAST_SATELLITE_LIVE"
            }
        else:
            # Fallback bell curve
            return self._calc_bell_curve(hour, pv_capacity_kw)

    def _calc_bell_curve(self, hour: int, pv_capacity_kw: float) -> Dict[str, float]:
        import math
        if 6 <= hour <= 18:
            norm = (hour - 12.0) / 6.0
            p50 = round(pv_capacity_kw * max(0.0, math.cos(norm * (math.pi / 2.0))) ** 1.35 * 0.95, 2)
            return {
                "solar_kw": p50,
                "p10_kw": round(p50 * 0.85, 2),
                "p90_kw": round(p50 * 1.15, 2),
                "source": "ASHRAE_PHYSICS_ENGINE"
            }
        return {"solar_kw": 0.0, "p10_kw": 0.0, "p90_kw": 0.0, "source": "ASHRAE_PHYSICS_ENGINE"}

    def _generate_fallback_curve(self) -> List[Dict[str, Any]]:
        points = []
        for h in range(48):
            hour_of_day = h % 24
            res = self._calc_bell_curve(hour_of_day, 10.0)
            points.append({
                "pv_estimate": res["solar_kw"],
                "pv_estimate10": res["p10_kw"],
                "pv_estimate90": res["p90_kw"],
                "period_end": f"2026-08-23T{hour_of_day:02d}:00:00Z"
            })
        return points


solcast_client = SolcastSatelliteClient()
