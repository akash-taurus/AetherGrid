import React from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  RotateCcw, 
  Sun, 
  Cloud, 
  CloudSun, 
  CloudRain, 
  Flame,
  UserCheck
} from 'lucide-react';
import type { SimulationState, WeatherCondition } from '../../types';
import { simClient } from '../../services/api';
import { GlassDropdown } from './GlassDropdown';

interface SimulationControllerProps {
  state: SimulationState;
  className?: string;
}

const weatherIcons: Record<WeatherCondition, React.ReactNode> = {
  sunny: <Sun className="w-4 h-4" />,
  partly_cloudy: <CloudSun className="w-4 h-4" />,
  overcast: <Cloud className="w-4 h-4" />,
  rainy: <CloudRain className="w-4 h-4" />,
};

const scenarioOptions = [
  { value: 'normal', label: 'Baseline Feeder Operation', sublabel: 'Clear skies & standard residential load profile' },
  { value: 'high_solar', label: 'Peak Solar Noon Surge', sublabel: 'Zero cloud cover, high irradiance surplus (11am-2pm)' },
  { value: 'ev_surge', label: 'Evening Peak Demand Surge', sublabel: 'EV fleet charging + cooking load spike (6pm-9pm)' },
  { value: 'cloud_drop', label: 'Sudden Cloud Intermittency', sublabel: 'Solar output drops 70% in 15 seconds' },
  { value: 'feeder_stress', label: 'Severe Overvoltage Alert', sublabel: 'High solar feed-in on low load branch' },
];

const personaOptions = [
  { value: 'sharma_family', label: 'Sharma Household (5kW Solar)', sublabel: 'Prosumer • Net seller of clean solar' },
  { value: 'patel_villa', label: 'Patel Residence (3kW + 5kWh BESS)', sublabel: 'Prosumer with battery arbitrage' },
  { value: 'verma_grocery', label: 'Verma Supermarket (10kW Solar)', sublabel: 'Commercial prosumer' },
  { value: 'ev_station', label: 'Community Fast EV Station', sublabel: 'High-load commercial buyer' },
];

export const SimulationController: React.FC<SimulationControllerProps> = ({
  state,
  className = '',
}) => {
  const speeds = [1, 2, 5, 10];

  const handleScenarioChange = (val: string) => {
    simClient.triggerScenario(val);
  };

  const handlePersonaChange = (val: string) => {
    simClient.loadPersona(val);
  };

  return (
    <div
      className={`rounded-md border border-stone-200 dark:border-stone-800 bg-white/90 dark:bg-[#121215]/90 backdrop-blur-md p-5 shadow-xs flex flex-wrap items-center justify-between gap-5 transition-colors duration-200 ${className}`}
    >
      {/* 1. Time, Clock & Status */}
      <div className="flex items-center gap-3.5">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-3 w-3">
            {state.is_running ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-stone-900 dark:bg-white" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-stone-900 dark:bg-white" />
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-3 w-3 bg-stone-400 dark:bg-stone-600" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono">
              <span className="text-xs px-2 py-0.5 rounded-sm font-bold uppercase bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700">
                Simulated Grid Clock
              </span>
              <span className="text-sm sm:text-base font-bold text-stone-950 dark:text-white">
                Day {state.current_day} &bull; {state.sim_time_str}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-sm font-bold uppercase bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300">
                {state.is_running ? 'Simulation Active' : 'Simulation Paused'}
              </span>
            </div>
            <span className="text-xs text-stone-500 dark:text-stone-400 font-mono font-medium block mt-0.5">
              Simulated Environment: {state.solar_irradiance_w_m2} W/m² Solar Irradiance &bull; {state.ambient_temp_celsius}°C Ambient Temp
            </span>
          </div>
        </div>
      </div>

      {/* 2. Playback, Step, Speed & Reset Functional Engine */}
      <div className="flex items-center gap-2.5">
        {/* Play / Pause Primary Button */}
        <button
          onClick={() => (state.is_running ? simClient.pause() : simClient.play())}
          className={`px-4 py-2 rounded-sm text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs bouncy-button ${
            state.is_running
              ? 'bg-stone-200 text-stone-900 dark:bg-stone-800 dark:text-stone-100 hover:bg-stone-300 dark:hover:bg-stone-700 border border-stone-300 dark:border-stone-700'
              : 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 hover:bg-stone-800 dark:hover:bg-stone-100'
          }`}
          title={state.is_running ? 'Pause Simulation (Space)' : 'Play Simulation (Space)'}
        >
          {state.is_running ? (
            <>
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Resume</span>
            </>
          )}
        </button>

        {/* Step Forward Button (+15 min) */}
        <button
          onClick={() => simClient.step()}
          className="px-3.5 py-2 rounded-sm bg-stone-100 dark:bg-[#18181b] hover:bg-stone-200 dark:hover:bg-[#202024] active:scale-90 active:brightness-125 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white text-sm font-bold font-mono flex items-center gap-1.5 transition-all duration-75 cursor-pointer select-none"
          title="Advance 15 minutes (Right Arrow or S)"
        >
          <SkipForward className="w-4 h-4" />
          <span>+15m</span>
        </button>

        {/* Simulation Speed Multiplier Selector */}
        <div className="flex bg-stone-100 dark:bg-[#18181b] p-0.5 rounded-sm border border-stone-200 dark:border-stone-700 text-xs font-mono">
          {speeds.map((spd) => (
            <button
              key={spd}
              onClick={() => simClient.setSpeed(spd)}
              className={`px-2.5 py-1 rounded-sm text-xs font-bold transition-all duration-75 active:scale-90 cursor-pointer select-none ${
                state.sim_speed_multiplier === spd
                  ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-2xs'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
              title={`Run at ${spd}x simulation speed`}
            >
              {spd}x
            </button>
          ))}
        </div>

        {/* Reset Simulation Button */}
        <button
          onClick={() => {
            if (window.confirm('Reset simulation clock to Day 1, 06:00 AM?')) {
              simClient.reset();
            }
          }}
          className="p-2.5 rounded-sm bg-stone-100 dark:bg-[#18181b] hover:bg-stone-200 dark:hover:bg-[#202024] active:scale-90 active:brightness-125 border border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white transition-all duration-75 cursor-pointer select-none"
          title="Reset Simulation (R)"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* 3. Weather Conditions & Environmental Control */}
      <div className="flex items-center gap-3">
        {/* Weather Conditions Switcher */}
        <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#18181b] p-1 rounded-sm border border-stone-200 dark:border-stone-700">
          {(['sunny', 'partly_cloudy', 'overcast', 'rainy'] as WeatherCondition[]).map((w) => (
            <button
              key={w}
              onClick={() => simClient.setWeather(w)}
              className={`p-2 rounded-sm transition-all duration-75 active:scale-90 cursor-pointer select-none ${
                state.weather === w
                  ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 shadow-2xs'
                  : 'text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
              title={`Set Weather: ${w.replace('_', ' ')}`}
            >
              {weatherIcons[w]}
            </button>
          ))}
        </div>

        {/* Scenarios & Personas */}
        <div className="hidden lg:flex items-center gap-2">
          <GlassDropdown
            options={scenarioOptions}
            value="normal"
            onChange={handleScenarioChange}
            icon={<Flame className="w-4 h-4 text-stone-700 dark:text-stone-300" />}
            size="md"
          />
          <GlassDropdown
            options={personaOptions}
            value="sharma_family"
            onChange={handlePersonaChange}
            icon={<UserCheck className="w-4 h-4 text-stone-700 dark:text-stone-300" />}
            size="md"
          />
        </div>
      </div>
    </div>
  );
};
