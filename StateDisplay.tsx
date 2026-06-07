import { BeepoState, STATE_CONFIG } from '../brain';

interface Props { state: BeepoState; lastTransition: { from: BeepoState; to: BeepoState } | null; }

export function StateDisplay({ state, lastTransition }: Props) {
  const config = STATE_CONFIG[state];
  return (
    <div className="text-center">
      <div className="inline-block px-4 py-2 rounded-lg border transition-all duration-500" style={{ borderColor: config.color, backgroundColor: `${config.color}15`, boxShadow: `0 0 15px ${config.color}25` }}>
        <div className="text-xs font-mono text-slate-500 mb-1">CURRENT STATE</div>
        <div className="text-lg font-semibold font-mono" style={{ color: config.color }}>{config.label}</div>
      </div>
      {lastTransition && (
        <div className="mt-2 text-xs font-mono text-slate-600">
          {STATE_CONFIG[lastTransition.from].label}<span className="mx-1 text-slate-500">&rarr;</span>{STATE_CONFIG[lastTransition.to].label}
        </div>
      )}
    </div>
  );
}
