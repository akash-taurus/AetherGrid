import time
import uuid
import logging
from typing import Dict, Any
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

# Configure structured logging format
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] [%(name)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)
logger = logging.getLogger("aethergrid")


class MetricsCollector:
    """
    In-memory Prometheus-compatible operational metrics collector.
    """
    def __init__(self):
        self.start_time = time.time()
        self.total_requests = 0
        self.http_2xx_count = 0
        self.http_4xx_count = 0
        self.http_5xx_count = 0
        self.total_latency_seconds = 0.0

    def record_request(self, status_code: int, duration: float):
        self.total_requests += 1
        self.total_latency_seconds += duration
        if 200 <= status_code < 300:
            self.http_2xx_count += 1
        elif 400 <= status_code < 500:
            self.http_4xx_count += 1
        elif status_code >= 500:
            self.http_5xx_count += 1

    def get_prometheus_metrics(self, sim_state: Dict[str, Any]) -> str:
        uptime = int(time.time() - self.start_time)
        avg_latency_ms = (self.total_latency_seconds / max(1, self.total_requests)) * 1000.0
        
        metrics_lines = [
            "# HELP aethergrid_uptime_seconds Total runtime of the platform engine in seconds",
            "# TYPE aethergrid_uptime_seconds gauge",
            f"aethergrid_uptime_seconds {uptime}",
            "",
            "# HELP aethergrid_http_requests_total Total number of HTTP requests processed",
            "# TYPE aethergrid_http_requests_total counter",
            f'aethergrid_http_requests_total{{status="2xx"}} {self.http_2xx_count}',
            f'aethergrid_http_requests_total{{status="4xx"}} {self.http_4xx_count}',
            f'aethergrid_http_requests_total{{status="5xx"}} {self.http_5xx_count}',
            "",
            "# HELP aethergrid_http_latency_avg_ms Average request latency in milliseconds",
            "# TYPE aethergrid_http_latency_avg_ms gauge",
            f"aethergrid_http_latency_avg_ms {avg_latency_ms:.2f}",
            "",
            "# HELP aethergrid_simulation_solar_kw Current total solar generation",
            "# TYPE aethergrid_simulation_solar_kw gauge",
            f"aethergrid_simulation_solar_kw {sim_state.get('grid_metrics', {}).get('total_solar_generation_kw', 0.0)}",
            "",
            "# HELP aethergrid_simulation_demand_kw Current total feeder demand",
            "# TYPE aethergrid_simulation_demand_kw gauge",
            f"aethergrid_simulation_demand_kw {sim_state.get('grid_metrics', {}).get('total_demand_kw', 0.0)}",
            "",
            "# HELP aethergrid_transformer_load_percent Current 250 kVA transformer load percent",
            "# TYPE aethergrid_transformer_load_percent gauge",
            f"aethergrid_transformer_load_percent {sim_state.get('grid_metrics', {}).get('transformer_load_percent', 0.0)}",
            "",
            "# HELP aethergrid_discom_toll_revenue_inr Cumulative wheeling revenue collected",
            "# TYPE aethergrid_discom_toll_revenue_inr counter",
            f"aethergrid_discom_toll_revenue_inr {sim_state.get('grid_metrics', {}).get('discom_wheeling_revenue_inr', 0.0)}",
            "",
            "# HELP aethergrid_p2p_traded_kwh_total Cumulative P2P solar volume traded",
            "# TYPE aethergrid_p2p_traded_kwh_total counter",
            f"aethergrid_p2p_traded_kwh_total {sim_state.get('grid_metrics', {}).get('p2p_trade_volume_kwh', 0.0)}",
        ]
        return "\n".join(metrics_lines) + "\n"


metrics_collector = MetricsCollector()


class StructuredLoggingMiddleware(BaseHTTPMiddleware):
    """
    Logs every inbound HTTP request with correlation ID and duration.
    """
    async def dispatch(self, request: Request, call_next) -> Response:
        req_id = uuid.uuid4().hex[:8]
        start_time = time.time()
        
        response = await call_next(request)
        
        duration = time.time() - start_time
        metrics_collector.record_request(response.status_code, duration)

        logger.info(
            f"[{req_id}] {request.method} {request.url.path} -> {response.status_code} "
            f"({duration*1000:.2f}ms) | Client: {request.client.host if request.client else 'local'}"
        )
        
        response.headers["X-Request-ID"] = req_id
        return response
