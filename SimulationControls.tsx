import { useState } from 'react';
import { BeepoEngine, PersonMemory } from '../brain';

interface Props { engine: BeepoEngine; persons: PersonMemory[]; }

export function SimulationControls({ engine, persons }: Props) {
  const [newPersonName, setNewPersonName] = useState('');
  const [noiseLevel, setNoiseLevel] = useState(10);

  return (
    <div className="space-y-3">
      <div className="text-xs font-mono text-slate-500 mb-2">SIMULATION CONTROLS</div>

      <div className="space-y-2">
        <div className="text-xs font-mono text-slate-400">Face Detection</div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => engine.simulateFaceDetected(null)} className="px-2.5 py-1 text-xs font-mono rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">Stranger</button>
          {persons.slice(0, 5).map(p => (
            <button key={p.id} onClick={() => engine.simulateFaceDetected(p.name)} className="px-2.5 py-1 text-xs font-mono rounded bg-indigo-900/50 hover:bg-indigo-800/50 text-indigo-300 transition-colors">{p.name}</button>
          ))}
          <button onClick={() => engine.simulateFaceLost()} className="px-2.5 py-1 text-xs font-mono rounded bg-slate-700 hover:bg-red-900/50 text-slate-300 hover:text-red-300 transition-colors">No Face</button>
        </div>
      </div>

      <div className="flex gap-1.5">
        <input type="text" value={newPersonName} onChange={e => setNewPersonName(e.target.value)} placeholder="New person name..." className="flex-1 px-2 py-1 text-xs font-mono rounded bg-slate-800 border border-slate-700 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-slate-500" />
        <button onClick={() => { if (newPersonName.trim()) { engine.simulateFaceDetected(newPersonName.trim()); setNewPersonName(''); } }} className="px-2.5 py-1 text-xs font-mono rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">Add</button>
      </div>

      <div className="flex gap-1.5">
        <button onClick={() => engine.simulateDistress()} className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-800/50 transition-colors">Simulate Distress</button>
        <button onClick={() => engine.setSensors({ distressDetected: false })} className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700 transition-colors">Clear Distress</button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-mono text-slate-400">Noise Level</span>
          <span className="text-xs font-mono text-slate-500">{noiseLevel}</span>
        </div>
        <div className="flex items-center gap-2">
          <input type="range" min={0} max={100} value={noiseLevel} onChange={e => { const v = Number(e.target.value); setNoiseLevel(v); engine.simulateNoise(v); }} className="flex-1 accent-amber-500" />
        </div>
      </div>

      <div className="flex gap-1.5">
        <button onClick={() => engine.simulateBatteryDrain()} className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded bg-sky-900/30 hover:bg-sky-900/50 text-sky-400 border border-sky-800/50 transition-colors">Battery -20</button>
        <button onClick={() => engine.simulateBatteryRecharge()} className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded bg-green-900/30 hover:bg-green-900/50 text-green-400 border border-green-800/50 transition-colors">Recharge</button>
      </div>

      <div className="flex gap-1.5">
        <button onClick={() => engine.tick()} className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">Advance Tick</button>
        <button onClick={() => engine.resetSensors()} className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700 transition-colors">Reset Sensors</button>
      </div>
    </div>
  );
}
