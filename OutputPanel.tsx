import { BeepoState, STATE_CONFIG } from '../brain';

interface Props { movement: { direction: string; speed: number }; servo: { gazeX: number; gazeY: number; focus: boolean }; state: BeepoState; }

const DIRECTION_LABELS: Record<string, string> = { forward: 'FWD', backward: 'REV', turn_left: 'LEFT', turn_right: 'RIGHT', stop: 'STOP' };

export function OutputPanel({ movement, servo, state }: Props) {
  const config = STATE_CONFIG[state];
  return (
    <div className="space-y-3">
      <div className="text-xs font-mono text-slate-500 mb-2">OUTPUT SYSTEM</div>
      <div className="px-3 py-2 rounded bg-slate-800/50 border border-slate-700/50">
        <div className="text-xs font-mono text-slate-400 mb-1.5">Movement</div>
        <div className="flex items-center gap-3">
          <div className="px-2 py-1 rounded text-xs font-mono font-semibold" style={{ color: config.color, backgroundColor: `${config.color}15` }}>{DIRECTION_LABELS[movement.direction] || movement.direction}</div>
          <div className="flex-1"><div className="h-1.5 bg-slate-700 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${movement.speed * 100}%`, backgroundColor: config.color }} /></div></div>
          <span className="text-xs font-mono text-slate-500">{Math.round(movement.speed * 100)}%</span>
        </div>
      </div>
      <div className="px-3 py-2 rounded bg-slate-800/50 border border-slate-700/50">
        <div className="text-xs font-mono text-slate-400 mb-1.5">Servo Eye</div>
        <div className="grid grid-cols-3 gap-2 text-xs font-mono">
          <div><span className="text-slate-500">Gaze X</span><div className="text-slate-300">{servo.gazeX.toFixed(2)}</div></div>
          <div><span className="text-slate-500">Gaze Y</span><div className="text-slate-300">{servo.gazeY.toFixed(2)}</div></div>
          <div><span className="text-slate-500">Focus</span><div className={servo.focus ? 'text-green-400' : 'text-slate-500'}>{servo.focus ? 'LOCKED' : 'SCAN'}</div></div>
        </div>
      </div>
      <div className="px-3 py-2 rounded bg-slate-800/50 border border-slate-700/50">
        <div className="text-xs font-mono text-slate-400 mb-2">State Map</div>
        <div className="flex flex-wrap gap-1">
          {Object.values(BeepoState).map(s => {
            const sc = STATE_CONFIG[s];
            const isActive = s === state;
            return (
              <div key={s} className={`px-1.5 py-0.5 rounded text-[9px] font-mono transition-all ${isActive ? 'font-bold scale-110' : 'opacity-40'}`} style={{ color: sc.color, backgroundColor: isActive ? `${sc.color}25` : 'transparent', border: isActive ? `1px solid ${sc.color}50` : '1px solid transparent' }}>
                {sc.label.split(' ')[0]}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
