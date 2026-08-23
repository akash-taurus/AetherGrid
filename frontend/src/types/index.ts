export type NodeType = 'prosumer' | 'consumer' | 'commercial' | 'ev_charger' | 'community_battery';
export type WeatherCondition = 'sunny' | 'partly_cloudy' | 'overcast' | 'rainy';
export type OrderType = 'bid' | 'ask';
export type OrderStatus = 'open' | 'partially_filled' | 'filled' | 'cancelled' | 'rejected_grid_constraint';
export type ViewMode = 'overview' | 'prosumer' | 'operator' | 'purpose';

export interface NodeState {
  id: string;
  name: string;
  type: NodeType;
  bus_index: number;
  distance_meters: number;
  solar_capacity_kw: number;
  current_solar_kw: number;
  base_load_kw: number;
  current_load_kw: number;
  battery_capacity_kwh: number;
  battery_soc_percent: number;
  battery_power_kw: number;
  net_power_kw: number;
  voltage_pu: number;
  voltage_volts: number;
  voltage_status: 'normal' | 'warning' | 'critical_over' | 'critical_under';
  inr_balance: number;
  energy_tokens: number;
  total_energy_sold_kwh: number;
  total_energy_bought_kwh: number;
  savings_vs_discom_inr: number;
  auto_trade_enabled: boolean;
  target_buy_max_price: number;
  target_sell_min_price: number;
}

export interface Order {
  id: string;
  node_id: string;
  node_name: string;
  order_type: OrderType;
  quantity_kwh: number;
  remaining_kwh: number;
  price_inr_per_kwh: number;
  created_at_sim_time: string;
  timestamp: number;
  status: OrderStatus;
}

export interface Trade {
  id: string;
  buyer_node_id: string;
  buyer_node_name: string;
  seller_node_id: string;
  seller_node_name: string;
  quantity_kwh: number;
  clearing_price_inr_per_kwh: number;
  total_amount_inr: number;
  discom_wheeling_fee_inr: number;
  seller_net_payout_inr: number;
  buyer_savings_inr: number;
  seller_gain_inr: number;
  sim_time: string;
  timestamp: number;
  grid_approved: boolean;
  block_hash?: string;
  zk_proof_hash?: string;
}

export interface GridMetrics {
  transformer_rated_kva: number;
  transformer_load_kva: number;
  transformer_load_percent: number;
  transformer_status: 'normal' | 'warning' | 'overloaded';
  reverse_power_flow: boolean;
  reverse_power_kw: number;
  total_solar_generation_kw: number;
  total_demand_kw: number;
  net_grid_import_kw: number;
  net_grid_export_kw: number;
  total_line_losses_kw: number;
  min_voltage_pu: number;
  max_voltage_pu: number;
  voltage_violations_count: number;
  discom_wheeling_revenue_inr: number;
  p2p_trade_volume_kwh: number;
  carbon_offset_kg_co2: number;
}

export interface Block {
  index: number;
  timestamp: number;
  sim_time: string;
  trades_count: number;
  trades: Trade[];
  previous_hash: string;
  merkle_root: string;
  hash: string;
  nonce: number;
  zk_verification_status: string;
}

export interface SimulationState {
  type?: string;
  is_running: boolean;
  sim_speed_multiplier: number;
  current_day: number;
  sim_hour: number;
  sim_minute: number;
  sim_time_str: string;
  weather: WeatherCondition;
  ambient_temp_celsius: number;
  solar_irradiance_w_m2: number;
  discom_retail_tariff_inr: number;
  discom_feed_in_tariff_inr: number;
  discom_wheeling_fee_rate_inr: number;
  nodes: NodeState[];
  grid_metrics: GridMetrics;
  active_bids: Order[];
  active_asks: Order[];
  recent_trades: Trade[];
  latest_blocks: Block[];
}

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'trade';
  title: string;
  description: string;
  timestamp: number;
}
