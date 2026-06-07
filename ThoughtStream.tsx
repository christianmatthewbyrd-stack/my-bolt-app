import { Thought } from '../brain';

interface Props { currentThought: string; thoughts: Thought[]; }

export function ThoughtStream({ currentThought, thoughts }: Props) {
  return (
    <div>
      <div className="text-xs font-mono text-slate-500 mb-2">INTERNAL THOUGHT</div>
      <div className="animate-beepo-think text-sm font-mono text-slate-300 mb-4 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
        &ldquo;{currentThought}&rdquo;
      </div>
      <div className="text-xs font-mono text-slate-500 mb-2">THOUGHT HISTORY</div>
      <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
        {thoughts.slice(0, 8).map(t => (
          <div key={t.id} className="text-xs font-mono text-slate-500 flex gap-2">
            <span className="text-slate-600 shrink-0">{new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            <span className="truncate">{t.thought}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
