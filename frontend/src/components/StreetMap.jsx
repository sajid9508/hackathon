import React from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

export default function StreetMap({ lights }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg min-h-[400px]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Street Map Simulation</h2>
        <div className="flex gap-4 text-xs font-medium">
          <span className="flex items-center gap-1 text-slate-400">
            <div className="w-3 h-3 rounded-full bg-slate-700"></div> OFF
          </span>
          <span className="flex items-center gap-1 text-slate-400">
            <div className="w-3 h-3 rounded-full bg-amber-400/30"></div> DIM
          </span>
          <span className="flex items-center gap-1 text-slate-400">
            <div className="w-3 h-3 rounded-full bg-amber-300"></div> ON (100%)
          </span>
          <span className="flex items-center gap-1 text-rose-400">
            <Activity size={14} /> Motion
          </span>
        </div>
      </div>

      <div className="relative w-full h-[400px] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        {/* Road Background */}
        <div className="absolute inset-0 flex flex-col justify-evenly px-12">
          <div className="w-full h-12 bg-slate-800/30 border-y border-slate-700/50 flex items-center">
            <div className="w-full border-t-2 border-dashed border-slate-600"></div>
          </div>
          <div className="w-full h-12 bg-slate-800/30 border-y border-slate-700/50 flex items-center">
            <div className="w-full border-t-2 border-dashed border-slate-600"></div>
          </div>
          <div className="w-full h-12 bg-slate-800/30 border-y border-slate-700/50 flex items-center">
            <div className="w-full border-t-2 border-dashed border-slate-600"></div>
          </div>
        </div>

        {/* Lights Grid */}
        <div className="absolute inset-0 p-8 grid grid-cols-4 grid-rows-3 gap-x-8 gap-y-16 pointer-events-none">
          {lights.map((light) => (
            <div key={light.id} className="relative flex justify-center items-center">
              {/* Pole */}
              <div className="absolute w-2 h-16 bg-slate-700 -bottom-8 rounded-full"></div>

              {/* Light fixture */}
              <motion.div
                animate={{
                  boxShadow:
                    light.brightness > 0
                      ? `0 0 ${light.brightness * 0.4}px rgba(253, 224, 71, ${light.brightness / 100}), 0 0 ${light.brightness * 0.8}px rgba(253, 224, 71, ${light.brightness / 200})`
                      : 'none',
                  backgroundColor: light.brightness > 0 ? `rgba(253, 224, 71, ${light.brightness / 100})` : '#334155',
                }}
                transition={{ duration: 0.5 }}
                className="w-6 h-6 rounded-full z-10 border-2 border-slate-800 relative"
              >
                {light.motionDetected && (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 2.5, opacity: [0.8, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute -inset-2 bg-rose-500 rounded-full z-0"
                  />
                )}

                {/* Label */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-slate-500 font-mono font-bold bg-slate-900 px-1 rounded">
                  L-{light.id + 1}
                </div>
                {/* Brightness Label */}
                {light.brightness > 0 && (
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-amber-300 font-mono">
                    {light.brightness}%
                  </div>
                )}
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
