import json
import asyncio
from typing import List, Dict, Any
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.core.simulator import simulation_engine


class ConnectionManager:
    """
    Manages live WebSocket connections for real-time digital twin streaming.
    """

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast_state(self, state_data: Dict[str, Any]):
        for connection in list(self.active_connections):
            try:
                await connection.send_json(state_data)
            except Exception:
                self.disconnect(connection)


manager = ConnectionManager()

router = APIRouter()


@router.websocket("/ws/live-stream")
async def websocket_live_stream(websocket: WebSocket):
    """
    Real-time WebSocket endpoint for streaming simulation state to the frontend.
    On connect, immediately sends the current state, then subscribes to
    simulation engine ticks for continuous updates.
    """
    await manager.connect(websocket)

    # Register a subscriber callback that broadcasts state to this connection
    async def on_tick(state_data: Dict[str, Any]):
        await manager.broadcast_state(state_data)

    simulation_engine.subscribe(on_tick)

    try:
        # Send initial state immediately so the frontend doesn't wait for the next tick
        initial_state = simulation_engine.get_full_state_dict()
        await websocket.send_json(initial_state)

        # Keep connection alive — listen for client messages (e.g., pings)
        while True:
            data = await websocket.receive_text()
            # Client can send heartbeat pings; we just ignore them
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        simulation_engine.unsubscribe(on_tick)
    except Exception:
        manager.disconnect(websocket)
        simulation_engine.unsubscribe(on_tick)
