import React from 'react';
import { Activity, Sun, Moon } from 'lucide-react';

export default function EnvironmentState({ ldrValue, predictedTraffic }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Activity size={18} className="text-emerald-400" /> Environment State
      </h2>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/50">
          <div className="text-xs text-slate-500 mb-1">Time of Day</div>
          <div className="text-lg font-semibold flex items-center gap-2">
            {ldrValue > 50 ? <Sun className="text-amber-400" size={18} /> : <Moon className="text-blue-300" size={18} />}
            {ldrValue > 50 ? 'Daytime' : 'Nighttime'}
          </div>
        </div>
        <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/50">
          <div className="text-xs text-slate-500 mb-1">AI Traffic Prediction</div>
          <div className={`text-lg font-bold ${predictedTraffic === 'HIGH' ? 'text-rose-400' : predictedTraffic === 'MED' ? 'text-amber-400' : 'text-emerald-400'}`}>
            {predictedTraffic}
          </div>
        </div>
      </div>
    </div>
  );
}
