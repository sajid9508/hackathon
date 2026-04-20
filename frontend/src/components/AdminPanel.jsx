import React from 'react';
import { Settings, Shield } from 'lucide-react';

export default function AdminPanel({ settings, setSettings }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden mt-6">
      <div className="absolute top-0 right-0 p-4 opacity-5"><Shield size={80} /></div>
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Settings size={18} className="text-purple-400" /> Admin Controls
      </h2>
      
      <div className="space-y-6 relative z-10">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">LDR Threshold (Day/Night)</span>
            <span className="font-mono text-purple-300">{settings.ldrThreshold}%</span>
          </div>
          <input 
            type="range" min="10" max="90" 
            value={settings.ldrThreshold} 
            onChange={(e) => setSettings({ ...settings, ldrThreshold: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
          <p className="text-xs text-slate-500 mt-1">Below this value, lights will turn ON.</p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Motion Sensitivity Multiplier</span>
            <span className="font-mono text-purple-300">{settings.motionSensitivity.toFixed(1)}x</span>
          </div>
          <input 
            type="range" min="0.5" max="2.0" step="0.1"
            value={settings.motionSensitivity} 
            onChange={(e) => setSettings({ ...settings, motionSensitivity: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-400">AI Prediction Pattern</span>
          </div>
          <select 
            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded p-2 text-sm outline-none focus:border-purple-500"
            value={settings.predictionPattern}
            onChange={(e) => setSettings({ ...settings, predictionPattern: e.target.value })}
          >
            <option value="DEFAULT">Default (Mixed Commute)</option>
            <option value="WEEKEND">Weekend (Late Night Peak)</option>
            <option value="FESTIVAL">Festival (High All Night)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
