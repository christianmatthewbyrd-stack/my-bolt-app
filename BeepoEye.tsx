import { useMemo } from 'react';
import { BeepoState, STATE_CONFIG, Emotions } from '../brain';

interface Props {
  state: BeepoState;
  emotions: Emotions;
  gazeX: number;
  gazeY: number;
  focus: boolean;
}

export function BeepoEye({ state, emotions, gazeX, gazeY, focus }: Props) {
  const config = STATE_CONFIG[state];
  const pupilSize = useMemo(() => {
    if (state === BeepoState.SOCIAL_ANXIETY || state === BeepoState.RETREAT_MODE) return 0.5;
    if (state === BeepoState.COMPASSION_OVERRIDE) return 0.9;
    if (state === BeepoState.FRIEND_MODE) return 0.75;
    if (focus) return 0.65;
    return 0.55;
  }, [state, focus]);

  const anxietyShake = emotions.anxiety > 70;

  return (
    <div className="relative flex items-center justify-center">
      <div className="absolute w-32 h-32 rounded-full blur-xl opacity-30 transition-colors duration-1000" style={{ backgroundColor: config.color }} />
      <div
        className={`relative w-24 h-24 rounded-full border-2 transition-all duration-700 flex items-center justify-center ${anxietyShake ? 'animate-beepo-shake' : ''}`}
        style={{
          borderColor: config.color,
          background: 'radial-gradient(circle at 40% 40%, #1a2332 0%, #0a0e17 70%)',
          boxShadow: `0 0 20px ${config.color}40, inset 0 0 15px ${config.color}20`,
        }}
      >
        <div
          className="rounded-full transition-all duration-500 flex items-center justify-center"
          style={{
            width: `${pupilSize * 100}%`,
            height: `${pupilSize * 100}%`,
            background: `radial-gradient(circle, ${config.color} 0%, ${config.color}80 60%, transparent 100%)`,
            transform: `translate(${gazeX * 15}px, ${gazeY * 10}px)`,
          }}
        >
          <div className="rounded-full bg-black" style={{ width: '40%', height: '40%', boxShadow: focus ? `0 0 8px ${config.color}` : 'none' }} />
        </div>
        <div className="absolute w-2 h-2 rounded-full bg-white/40" style={{ top: '25%', left: '30%', transform: `translate(${gazeX * 8}px, ${gazeY * 5}px)` }} />
      </div>
      <div className="absolute top-0 left-0 w-full h-1/2 rounded-t-full transition-all duration-300" style={{ background: 'linear-gradient(to bottom, #0a0e17 0%, transparent 100%)', opacity: state === BeepoState.RETREAT_MODE ? 0.5 : 0.15 }} />
    </div>
  );
}
