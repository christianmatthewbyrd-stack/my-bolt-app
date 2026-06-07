import { Emotions } from '../brain';

interface Props { emotions: Emotions; }

const EMOTION_CONFIG = [
  { key: 'stress' as const, label: 'Stress', color: '#ef4444', icon: '!!' },
  { key: 'trust' as const, label: 'Trust', color: '#22c55e', icon: '<>' },
  { key: 'comfort' as const, label: 'Comfort', color: '#818cf8', icon: '~~' },
  { key: 'anxiety' as const, label: 'Anxiety', color: '#f59e0b', icon: '?!' },
  { key: 'curiosity' as const, label: 'Curiosity', color: '#a78bfa', icon: '??' },
  { key: 'concern' as const, label: 'Concern', color: '#fb923c', icon: '?!' },
  { key: 'loneliness' as const, label: 'Loneliness', color: '#6366f1', icon: '..' },
  { key: 'battery' as const, label: 'Battery', color: '#38bdf8', icon: '[]' },
];

export function EmotionPanel({ emotions }: Props) {
  return (
    <div className="space-y-2">
      {EMOTION_CONFIG.map(({ key, label, color, icon }) => {
        const value = emotions[key];
        return (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <span style={{ color }}>{icon}</span>{label}
              </span>
              <span className="text-xs font-mono font-semibold" style={{ color }}>{Math.round(value)}</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${value}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}60` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
