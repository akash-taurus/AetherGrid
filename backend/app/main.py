import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.endpoints import router as v1_router
from app.api.websocket import router as ws_router
from app.core.simulator import simulation_engine
from app.db.session import init_db
from app.core.config import settings
from app.core.security import SecurityAndRateLimitMiddleware
from app.core.observability import StructuredLoggingMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialize database and start simulation engine heartbeat
    try:
        await init_db()
    except Exception as e:
        print(f"Database initialization notice: {e}")

    simulation_engine.start()
    yield
    # Shutdown: stop simulation engine
    simulation_engine.stop()


app = FastAPI(
    title="AetherGrid — Decentralized Zero-Knowledge Microgrid Protocol API",
    description="Physical AC-OPF, Continuous Double Auction & Cryptographic Settlement Engine for PM Surya Ghar",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# 1. Structured Logging Middleware
app.add_middleware(StructuredLoggingMiddleware)

# 2. Security Headers & Rate Limiting Middleware
app.add_middleware(SecurityAndRateLimitMiddleware)

# 3. CORS Middleware for React Vite client
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Versioned API v1 and Legacy /api routes for seamless compatibility
app.include_router(v1_router, prefix="/api/v1")
app.include_router(v1_router, prefix="/api")
app.include_router(ws_router)


@app.get("/", tags=["General"])
async def root():
    return {
        "platform": "AetherGrid",
        "description": "Decentralized Zero-Knowledge Microgrid & AC-OPF Trading Protocol",
        "version": "2.0.0",
        "status": "online",
        "docs_url": "/docs",
        "websocket_url": "/ws/live-stream",
        "api_v1": "/api/v1"
    }
