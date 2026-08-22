import time
from typing import Dict, Tuple
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response, JSONResponse
from app.core.config import settings


class RateLimiter:
    """
    Sliding-window / in-memory rate limiter per IP address.
    """
    def __init__(self):
        # Maps IP -> list of request timestamps
        self.requests: Dict[str, list] = {}

    def is_allowed(self, ip: str, max_requests: int = 120, window_seconds: int = 60) -> Tuple[bool, int]:
        now = time.time()
        timestamps = self.requests.get(ip, [])
        
        # Prune expired timestamps outside the window
        valid_timestamps = [t for t in timestamps if now - t < window_seconds]
        
        if len(valid_timestamps) >= max_requests:
            retry_after = int(window_seconds - (now - valid_timestamps[0]))
            self.requests[ip] = valid_timestamps
            return False, max(1, retry_after)
        
        valid_timestamps.append(now)
        self.requests[ip] = valid_timestamps
        return True, 0


rate_limiter = RateLimiter()


class SecurityAndRateLimitMiddleware(BaseHTTPMiddleware):
    """
    Applies security headers and IP rate limiting to protect the API against abuse.
    """
    async def dispatch(self, request: Request, call_next) -> Response:
        client_ip = request.client.host if request.client else "127.0.0.1"
        path = request.url.path

        # Determine limit based on endpoint sensitivity
        if path.startswith("/api/v1/auth") or path.startswith("/api/auth"):
            limit = settings.AUTH_RATE_LIMIT_PER_MINUTE
        else:
            limit = settings.RATE_LIMIT_PER_MINUTE

        allowed, retry_after = rate_limiter.is_allowed(client_ip, max_requests=limit)
        if not allowed:
            return JSONResponse(
                status_code=429,
                content={
                    "error": "Rate limit exceeded",
                    "detail": f"Too many requests from {client_ip}. Please retry after {retry_after} seconds."
                },
                headers={"Retry-After": str(retry_after)}
            )

        response = await call_next(request)

        # Inject robust HTTP security headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        return response
