import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { Sparkles, Satellite } from 'lucide-react';
import { WarmGlowBadge } from './ui/WarmGlowBadge';
import { WatermelonTabs } from './ui/WatermelonTabs';
import { useTheme } from '../context/ThemeContext';
import { API_BASE } from '../services/api';

interface ForecastDataPoint {
  hour: number;
  time_label: string;
  predicted_solar_kw: number;
  p10_lower_kw: number;
  p90_upper_kw: number;
  source?: string;
}

interface BatterySchedulePoint {
  hour: number;
  time_label: string;
  recommended_action: string;
  battery_flow_kw: number;
  strategy_note: string;
}

interface AIForecastChartProps {
  nodeId: string;
  nodeName: string;
  solarCapacityKw: number;
}

export const AIForecastChart: React.FC<AIForecastChartProps> = ({
  nodeId,
  nodeName,
  solarCapacityKw,
}) => {
  const { isDark } = useTheme();
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [batterySchedule, setBatterySchedule] = useState<BatterySchedulePoint[]>([]);
  const [activeTab, setActiveTab] = useState<'chart' | 'battery'>('chart');
  const [dataSource, setDataSource] = useState<string>('Solcast Satellite');

  useEffect(() => {
    fetch(`${API_BASE}/telemetry/forecast-24h?node_id=${nodeId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.solar_forecast && data.demand_forecast) {
          const merged = data.solar_forecast.map((s: ForecastDataPoint, i: number) => ({
            time: s.time_label,
            Solar: s.predicted_solar_kw,
            Demand: data.demand_forecast[i]?.predicted_demand_kw || 1.5,
            Solar_P90: s.p90_upper_kw,
          }));
          setForecastData(merged);
          setBatterySchedule(data.optimal_battery_schedule || []);
          if (data.solar_forecast[0]?.source) {
            setDataSource(data.solar_forecast[0].source.replace(/_/g, ' '));
          }
        }
      })
      .catch(() => {
        const mockMerged = [];
        const mockSchedule: BatterySchedulePoint[] = [];
        for (let h = 0; h < 24; h++) {
          let s = 0;
          if (h >= 6 && h <= 18) {
            s = Math.max(0, solarCapacityKw * Math.sin(((h - 6) / 12) * Math.PI) * 0.95);
          }
          const d = h >= 18 && h <= 22 ? 3.5 : h >= 7 && h <= 9 ? 2.8 : 1.2;
          const timeStr = `${h.toString().padStart(2, '0')}:00`;
          mockMerged.push({
            time: timeStr,
            Solar: parseFloat(s.toFixed(2)),
            Demand: parseFloat(d.toFixed(2)),
            Solar_P90: parseFloat((s * 1.15).toFixed(2)),
          });

          mockSchedule.push({
            hour: h,
            time_label: timeStr,
            recommended_action: s > d && h >= 10 && h <= 14 ? 'CHARGE' : d > s && h >= 18 && h <= 21 ? 'DISCHARGE' : 'IDLE',
            battery_flow_kw: s > d && h >= 10 && h <= 14 ? 2.0 : d > s && h >= 18 && h <= 21 ? 1.8 : 0.0,
            strategy_note: s > d ? 'Absorb solar surplus' : d > s ? 'Avoid peak grid tariff' : 'Baseline'
          });
        }
        setForecastData(mockMerged);
        setBatterySchedule(mockSchedule);
      });
  }, [nodeId, solarCapacityKw]);

  return (
    <div className="bg-stone-50 dark:bg-[#18181b] rounded-sm border border-stone-200 dark:border-stone-800 p-5 mt-3 space-y-4 transition-colors duration-200">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-stone-900 dark:text-white" />
          <span className="text-sm font-black text-stone-900 dark:text-white">
            24h Predictive Curve ({nodeName})
          </span>
          <WarmGlowBadge size="sm" className="rounded-sm text-xs">
            <Satellite className="w-3.5 h-3.5" />
            {dataSource}
          </WarmGlowBadge>
        </div>

        <WatermelonTabs
          tabs={[
            { id: 'chart', label: 'Solar vs Demand' },
            { id: 'battery', label: 'Battery Dispatch' },
          ]}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'chart' | 'battery')}
          variant="fluid"
          size="sm"
        />
      </div>

      {activeTab === 'chart' ? (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="monochromeSolarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={isDark ? '#ffffff' : '#18181b'} stopOpacity={isDark ? 0.35 : 0.2} />
                  <stop offset="95%" stopColor={isDark ? '#ffffff' : '#18181b'} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e2e4e8'} />
              <XAxis dataKey="time" stroke={isDark ? '#71717a' : '#71717a'} tick={{ fontSize: 11, fill: isDark ? '#a1a1aa' : '#52525b', fontWeight: 'bold' }} interval={3} />
              <YAxis stroke={isDark ? '#71717a' : '#71717a'} tick={{ fontSize: 11, fill: isDark ? '#a1a1aa' : '#52525b', fontWeight: 'bold' }} unit=" kW" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: isDark ? '#121215' : '#ffffff', 
                  borderColor: isDark ? '#27272a' : '#e2e4e8', 
                  borderRadius: '2px', 
                  fontSize: '12px', 
                  fontFamily: 'monospace',
                  fontWeight: 'bold',
                  color: isDark ? '#f4f4f5' : '#09090b',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', paddingTop: '6px' }} />
              <Area type="monotone" dataKey="Solar" stroke={isDark ? '#ffffff' : '#18181b'} strokeWidth={2.5} fillOpacity={1} fill="url(#monochromeSolarGradient)" />
              <Area type="monotone" dataKey="Demand" stroke={isDark ? '#71717a' : '#71717a'} strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={0} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto font-mono text-xs sm:text-sm pr-1">
          {batterySchedule.slice(6, 22).map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-sm border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#121215] flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-stone-900 dark:text-stone-100 font-black">{item.time_label}</span>
                <span className="text-xs px-2 py-0.5 rounded-sm font-bold uppercase bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100">
                  {item.recommended_action}
                </span>
                <span className="text-stone-500 dark:text-stone-400 text-xs hidden sm:inline font-medium">{item.strategy_note}</span>
              </div>
              <span className="font-black text-stone-900 dark:text-white">
                {item.battery_flow_kw > 0 ? `${item.battery_flow_kw} kW` : 'Idle'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
