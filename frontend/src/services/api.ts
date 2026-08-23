import type { SimulationState, WeatherCondition, OrderType } from '../types';

const envApi = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
const envWs = (import.meta.env.VITE_WS_URL as string | undefined)?.trim();

export const API_ROOT = envApi ? envApi.replace(/\/+$/, '') : 'http://localhost:8000';
export const API_BASE = `${API_ROOT}/api/v1`;
export const WS_URL = envWs
  ? envWs
  : (envApi
      ? `${envApi.replace(/^http/, 'ws').replace(/\/+$/, '')}/ws/live-stream`
      : 'ws://localhost:8000/ws/live-stream');

export class SimulationClient {
  private ws: WebSocket | null = null;
  private listeners: ((state: SimulationState) => void)[] = [];
  private lastState: SimulationState | null = null;
  private reconnectTimer: any = null;

  connect(onState?: (state: SimulationState) => void) {
    if (onState) {
      this.listeners.push(onState);
    }
    this._initWebSocket();
  }

  subscribe(callback: (state: SimulationState) => void): () => void {
    this.listeners.push(callback);
    if (!this.ws) {
      this._initWebSocket();
    }
    if (this.lastState) {
      callback(this.lastState);
    }
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  getState(): SimulationState | null {
    return this.lastState;
  }

  private _initWebSocket() {
    try {
      this.ws = new WebSocket(WS_URL);

      this.ws.onopen = () => {
        console.log('Connected to AetherGrid Live Simulation Stream');
      };

      this.ws.onmessage = (event) => {
        try {
          const data: SimulationState = JSON.parse(event.data);
          this.lastState = data;
          this.listeners.forEach((fn) => fn(data));
        } catch (err) {
          console.error('Error parsing WS message:', err);
        }
      };

      this.ws.onclose = () => {
        this.reconnectTimer = setTimeout(() => this._initWebSocket(), 2000);
      };

      this.ws.onerror = (err) => {
        console.error('WS error:', err);
        this.ws?.close();
      };
    } catch (e) {
      console.error('Failed to initiate WS:', e);
      this.reconnectTimer = setTimeout(() => this._initWebSocket(), 2000);
    }
  }

  disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
  }

  async play() {
    await fetch(`${API_BASE}/control/play`, { method: 'POST' });
  }

  async pause() {
    await fetch(`${API_BASE}/control/pause`, { method: 'POST' });
  }

  async step() {
    await fetch(`${API_BASE}/control/step`, { method: 'POST' });
  }

  async reset() {
    await fetch(`${API_BASE}/control/reset`, { method: 'POST' });
  }

  async setSpeed(multiplier: number) {
    await fetch(`${API_BASE}/control/speed?multiplier=${multiplier}`, {
      method: 'POST',
    });
  }

  async setWeather(weather: WeatherCondition) {
    await fetch(`${API_BASE}/control/weather?weather=${weather}`, {
      method: 'POST',
    });
  }

  async toggleNodeAuto(nodeId: string) {
    await fetch(`${API_BASE}/nodes/${nodeId}/toggle-auto`, { method: 'POST' });
  }

  async placeOrder(params: {
    node_id: string;
    order_type: OrderType;
    quantity_kwh: number;
    price_inr_per_kwh: number;
  }) {
    const res = await fetch(`${API_BASE}/orders/place`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return await res.json();
  }

  async cancelOrder(orderId: string) {
    const res = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
      method: 'POST',
    });
    return await res.json();
  }

  async triggerScenario(scenario: string) {
    try {
      await fetch(`${API_BASE}/control/scenario?scenario=${scenario}`, { method: 'POST' });
    } catch (e) {
      console.error('Failed to trigger scenario:', e);
    }
  }

  async loadPersona(persona: string) {
    try {
      await fetch(`${API_BASE}/control/persona?persona=${persona}`, { method: 'POST' });
    } catch (e) {
      console.error('Failed to load persona:', e);
    }
  }
}

export const simClient = new SimulationClient();
