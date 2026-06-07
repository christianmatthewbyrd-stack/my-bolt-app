import { JournalEntry, DialogueEntry } from '../brain';

interface Props { journal: JournalEntry[]; dialogue: DialogueEntry[]; }

export function LogPanels({ journal, dialogue }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-mono text-slate-500 mb-2">JOURNAL</div>
        <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
          {journal.slice(0, 10).map(j => (
            <div key={j.id} className="text-xs font-mono flex gap-2">
              <span className="text-slate-600 shrink-0">{new Date(j.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <span className="text-slate-400">{j.entry}</span>
            </div>
          ))}
          {journal.length === 0 && <div className="text-xs font-mono text-slate-600 italic">No journal entries yet.</div>}
        </div>
      </div>
      <div>
        <div className="text-xs font-mono text-slate-500 mb-2">SPOKEN DIALOGUE</div>
        <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
          {dialogue.slice(0, 10).map(d => (
            <div key={d.id} className="text-xs font-mono flex gap-2">
              <span className="text-slate-600 shrink-0">{new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <span className="text-sky-300">&ldquo;{d.speech}&rdquo;</span>
              {d.targetPerson && <span className="text-slate-600">to {d.targetPerson}</span>}
            </div>
          ))}
          {dialogue.length === 0 && <div className="text-xs font-mono text-slate-600 italic">No dialogue yet.</div>}
        </div>
      </div>
    </div>
  );
}
