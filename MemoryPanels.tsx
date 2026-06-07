import { PersonMemory, ObjectMemory, LocationMemory } from '../brain';

interface PersonsPanelProps { persons: PersonMemory[]; }

export function PersonsPanel({ persons }: PersonsPanelProps) {
  if (persons.length === 0) return (
    <div>
      <div className="text-xs font-mono text-slate-500 mb-2">KNOWN PERSONS</div>
      <div className="text-xs font-mono text-slate-600 italic">No persons known yet.</div>
    </div>
  );
  return (
    <div>
      <div className="text-xs font-mono text-slate-500 mb-2">KNOWN PERSONS</div>
      <div className="space-y-2">
        {persons.map(p => (
          <div key={p.id} className="px-3 py-2 rounded bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-mono font-semibold text-slate-300">{p.name}</span>
              <span className="text-xs font-mono text-slate-500">+{p.positiveEncounters} / -{p.negativeEncounters}</span>
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="flex justify-between mb-0.5"><span className="text-xs font-mono text-green-400">Trust</span><span className="text-xs font-mono text-green-400">{p.trust}</span></div>
                <div className="h-1 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${p.trust}%` }} /></div>
              </div>
              <div className="flex-1">
                <div className="flex justify-between mb-0.5"><span className="text-xs font-mono text-indigo-400">Comfort</span><span className="text-xs font-mono text-indigo-400">{p.comfort}</span></div>
                <div className="h-1 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-indigo-400 rounded-full transition-all" style={{ width: `${p.comfort}%` }} /></div>
              </div>
            </div>
            {p.lastSeenTimestamp && <div className="text-xs font-mono text-slate-600 mt-1">Last seen: {new Date(p.lastSeenTimestamp).toLocaleString()}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

interface ObjectsPanelProps { objects: ObjectMemory[]; }

export function ObjectsPanel({ objects }: ObjectsPanelProps) {
  return (
    <div>
      <div className="text-xs font-mono text-slate-500 mb-2">WORLD OBJECTS</div>
      <div className="space-y-1">
        {objects.map(o => (
          <div key={o.id} className="flex items-center gap-2 px-2 py-1.5 rounded bg-slate-800/30">
            <span className="text-xs font-mono text-slate-300 flex-1">{o.name}</span>
            <span className="text-xs font-mono text-green-500">T:{o.trust}</span>
            <span className="text-xs font-mono text-orange-400">C:{o.concern}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface LocationsPanelProps { locations: LocationMemory[]; }

export function LocationsPanel({ locations }: LocationsPanelProps) {
  return (
    <div>
      <div className="text-xs font-mono text-slate-500 mb-2">LOCATIONS</div>
      <div className="space-y-1">
        {locations.map(l => (
          <div key={l.id} className="flex items-center gap-2 px-2 py-1.5 rounded bg-slate-800/30">
            <span className="text-xs font-mono text-slate-300 flex-1">{l.name.replace('_', ' ')}</span>
            <span className="text-xs font-mono text-sky-400">S:{l.safety}</span>
            <span className="text-xs font-mono text-indigo-400">C:{l.comfort}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
