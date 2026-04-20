import React, { useState, useEffect } from 'react';
import { Zap, Settings, Sliders, Play, Pause, FastForward, Sun, RefreshCw, Server } from 'lucide-react';
import { logEnergyData } from './api';

import StreetMap from './components/StreetMap';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AdminPanel from './components/AdminPanel';
import EnvironmentState from './components/EnvironmentState';

const trafficPredictionPatterns = {
  DEFAULT: {
    0: 'LOW', 1: 'LOW', 2: 'LOW', 3: 'LOW', 4: 'LOW', 5: 'LOW',
    6: 'MED', 7: 'HIGH', 8: 'HIGH', 9: 'MED', 10: 'LOW', 11: 'LOW',
    12: 'LOW', 13: 'LOW', 14: 'LOW', 15: 'MED', 16: 'MED', 17: 'HIGH',
    18: 'HIGH', 19: 'HIGH', 20: 'MED', 21: 'MED', 22: 'LOW', 23: 'LOW'
  },
  WEEKEND: {
    0: 'MED', 1: 'MED', 2: 'LOW', 3: 'LOW', 4: 'LOW', 5: 'LOW',
    6: 'LOW', 7: 'LOW', 8: 'MED', 9: 'MED', 10: 'MED', 11: 'MED',
    12: 'MED', 13: 'MED', 14: 'MED', 15: 'MED', 16: 'MED', 17: 'HIGH',
    18: 'HIGH', 19: 'HIGH', 20: 'HIGH', 21: 'HIGH', 22: 'HIGH', 23: 'HIGH'
  },
  FESTIVAL: {
    0: 'HIGH', 1: 'HIGH', 2: 'HIGH', 3: 'MED', 4: 'MED', 5: 'LOW',
    6: 'LOW', 7: 'MED', 8: 'MED', 9: 'MED', 10: 'MED', 11: 'MED',
    12: 'HIGH', 13: 'HIGH', 14: 'HIGH', 15: 'HIGH', 16: 'HIGH', 17: 'HIGH',
    18: 'HIGH', 19: 'HIGH', 20: 'HIGH', 21: 'HIGH', 22: 'HIGH', 23: 'HIGH'
  }
};

const initialLights = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  status: 'OFF',
  brightness: 0,
  motionDetected: false
}));

export default function App() {
  const [time, setTime] = useState(12 * 60); // 12:00 PM
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  
  const [ldrValue, setLdrValue] = useState(100);
  const [aiMode, setAiMode] = useState(true);
  const [motionSimulation, setMotionSimulation] = useState(false);
  const [lights, setLights] = useState(initialLights);
  
  const [energyLog, setEnergyLog] = useState([]);
  const [totalEnergy, setTotalEnergy] = useState(0);

  // Admin settings
  const [settings, setSettings] = useState({
    ldrThreshold: 50,
    motionSensitivity: 1.0,
    predictionPattern: 'DEFAULT',
  });

  // Time simulation
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setTime(prev => (prev + speed) % (24 * 60));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  const hour = Math.floor(time / 60);
  const minute = time % 60;
  const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  
  const predictedTraffic = trafficPredictionPatterns[settings.predictionPattern][hour];

  // Auto-update LDR (Solar Curve)
  useEffect(() => {
    if (isPlaying) {
      let calculatedLDR = 0;
      if (time > 360 && time < 1080) { // 6 AM to 6 PM
        const distanceFromNoon = Math.abs(time - 720);
        calculatedLDR = Math.max(0, 100 - (distanceFromNoon / 360) * 100);
      }
      setLdrValue(Math.floor(calculatedLDR));
    }
  }, [time, isPlaying]);

  // Motion Events
  useEffect(() => {
    let interval;
    if (motionSimulation && isPlaying) {
      interval = setInterval(() => {
        const baseChance = predictedTraffic === 'HIGH' ? 0.8 : predictedTraffic === 'MED' ? 0.3 : 0.1;
        const chance = baseChance * settings.motionSensitivity;
        
        if (Math.random() < chance) {
          const randomLight = Math.floor(Math.random() * lights.length);
          setLights(prev => {
            const newLights = [...prev];
            newLights[randomLight] = { ...newLights[randomLight], motionDetected: true };
            return newLights;
          });
          
          setTimeout(() => {
            setLights(prev => {
              const newLights = [...prev];
              newLights[randomLight] = { ...newLights[randomLight], motionDetected: false };
              return newLights;
            });
          }, 3000);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [motionSimulation, isPlaying, predictedTraffic, lights.length, settings.motionSensitivity]);

  // Logic Engine
  useEffect(() => {
    let currentEnergyTick = 0;

    const newLights = lights.map(light => {
      let targetBrightness = 0;
      let status = 'OFF';

      if (ldrValue > settings.ldrThreshold) {
        targetBrightness = 0; // Day time
      } else {
        if (aiMode) {
          if (light.motionDetected) {
            targetBrightness = 100;
          } else if (predictedTraffic === 'HIGH') {
            targetBrightness = 80;
          } else if (predictedTraffic === 'MED') {
            targetBrightness = 50;
          } else {
            targetBrightness = 20;
          }
        } else {
          targetBrightness = 100; // Traditional always on at night
        }
      }

      if (targetBrightness > 0) status = 'ON';
      currentEnergyTick += targetBrightness * 0.5;

      return { ...light, brightness: targetBrightness, status };
    });

    const hasChanged = newLights.some((nl, i) => nl.brightness !== lights[i].brightness || nl.motionDetected !== lights[i].motionDetected);
    if (hasChanged) {
        setLights(newLights);
    }
    
    // Log energy
    if (isPlaying && (time % 10 === 0)) {
      setTotalEnergy(prev => prev + currentEnergyTick);
      const savings = aiMode && ldrValue <= settings.ldrThreshold ? (lights.length * 100 * 0.5) - currentEnergyTick : 0;
      
      // Send to backend (fire and forget)
      logEnergyData({
        simulatedTime: timeString,
        energyConsumed: currentEnergyTick,
        energySaved: savings,
        aiModeActive: aiMode
      });

      setEnergyLog(prev => {
        const newLog = [...prev, {
          time: timeString,
          energy: currentEnergyTick,
          savings: savings
        }];
        if (newLog.length > 50) newLog.shift();
        return newLog;
      });
    }

  }, [ldrValue, aiMode, predictedTraffic, lights, time, isPlaying, timeString, settings.ldrThreshold]);

  // Demo Scenarios
  const runScenario = (scenario) => {
    setIsPlaying(false);
    if (scenario === 'PEAK') {
      setTime(19 * 60); // 7:00 PM
      setLdrValue(10);
      setAiMode(true);
      setMotionSimulation(true);
      setSettings(s => ({ ...s, predictionPattern: 'DEFAULT' }));
    } else if (scenario === 'EMPTY') {
      setTime(3 * 60); // 3:00 AM
      setLdrValue(0);
      setAiMode(true);
      setMotionSimulation(true);
      setSettings(s => ({ ...s, predictionPattern: 'DEFAULT' }));
    } else if (scenario === 'MIXED') {
      setTime(12 * 60); // 12:00 PM
      setLdrValue(100);
      setAiMode(true);
      setMotionSimulation(true);
    }
    setTimeout(() => setIsPlaying(true), 500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 font-sans">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
            <Zap className="text-blue-400" /> Lumina AI
          </h1>
          <p className="text-slate-400 text-sm mt-1">Smart Street Lighting Energy Optimization Platform</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-2xl font-mono font-bold text-blue-300">{timeString}</span>
            <span className="text-xs text-slate-500">SIMULATED TIME</span>
          </div>
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
             <button onClick={() => setIsPlaying(!isPlaying)} className={`p-2 rounded ${isPlaying ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
             </button>
             <button onClick={() => setSpeed(s => s === 1 ? 5 : s === 5 ? 15 : 1)} className="p-2 text-slate-400 hover:text-white transition-colors">
                <FastForward size={18} /> <span className="text-xs ml-1">{speed}x</span>
             </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Controls & Metrics */}
        <div className="space-y-6">
          
          {/* Controls Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10"><Settings size={40} /></div>
             <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Sliders size={18} className="text-blue-400" /> System Controls</h2>
             
             <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">AI Optimization Mode</span>
                  <button 
                    onClick={() => setAiMode(!aiMode)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${aiMode ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${aiMode ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">Motion Sensors</span>
                  <button 
                    onClick={() => setMotionSimulation(!motionSimulation)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${motionSimulation ? 'bg-blue-500' : 'bg-slate-700'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${motionSimulation ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400 flex items-center gap-1"><Sun size={14} /> Ambient Light (LDR)</span>
                    <span className="font-mono text-amber-300">{ldrValue}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={ldrValue} 
                    onChange={(e) => { setLdrValue(Number(e.target.value)); setIsPlaying(false); }}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                  <p className="text-xs text-slate-600 mt-1">Manual override pauses simulation</p>
                </div>
             </div>
          </div>

          <EnvironmentState ldrValue={ldrValue} predictedTraffic={predictedTraffic} />

          {/* Energy Saved Card */}
          <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-800/30 rounded-xl p-5 shadow-lg">
             <div className="flex justify-between items-start mb-2">
                <h2 className="text-sm font-semibold text-emerald-400 flex items-center gap-2"><Zap size={16} /> Total Energy Usage</h2>
             </div>
             <div className="text-3xl font-bold text-white mb-1 font-mono">
                {Math.round(totalEnergy).toLocaleString()} <span className="text-sm text-slate-400 font-sans">kWh</span>
             </div>
             {aiMode && (
                <div className="text-xs text-emerald-400 bg-emerald-950 inline-block px-2 py-1 rounded border border-emerald-800">
                  Efficiency optimized by AI
                </div>
             )}
          </div>

          {/* Demo Scenarios */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
             <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><RefreshCw size={18} className="text-amber-400" /> Demo Scenarios</h2>
             <div className="space-y-2">
               <button onClick={() => runScenario('PEAK')} className="w-full text-left px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-sm transition-colors text-slate-300">
                 🌆 Evening Peak Traffic
               </button>
               <button onClick={() => runScenario('EMPTY')} className="w-full text-left px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-sm transition-colors text-slate-300">
                 🌙 Late Night Empty Streets
               </button>
               <button onClick={() => runScenario('MIXED')} className="w-full text-left px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-sm transition-colors text-slate-300">
                 ☀️ Daytime Simulation
               </button>
             </div>
          </div>

          <AdminPanel settings={settings} setSettings={setSettings} />
        </div>

        {/* Center: Grid and Charts */}
        <div className="lg:col-span-3">
           <StreetMap lights={lights} />
           <AnalyticsDashboard energyLog={energyLog} />
        </div>
      </div>
    </div>
  );
}
