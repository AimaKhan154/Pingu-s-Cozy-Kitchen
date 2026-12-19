import type { PinguMood } from '../game/usePinguGame';

const PINGU_IMG = '/src/assets/images/pingu_chef_mascot_1797686051339.jpg';

interface PinguCompanionProps {
  mood: PinguMood;
  line: string;
  level: number;
  levelLabel: string;
  combo: number;
}

export function PinguCompanion({ mood, line, combo }: PinguCompanionProps) {
  const animClass =
    mood === 'happy'
      ? 'anim-pingu-happy'
      : mood === 'sad'
        ? 'anim-pingu-sad'
        : 'anim-pingu-idle';

  const bubbleTone =
    mood === 'happy'
      ? 'bg-[#edf6f0] text-[#264d36] border-[#6ca883]'
      : mood === 'sad'
        ? 'bg-[#fceeee] text-[#7a2c2c] border-[#d68888]'
        : mood === 'urgent'
          ? 'bg-[#fdf1e3] text-[#6d381c] border-[#d9955e]'
          : 'bg-[#fffaf0] text-[#4a3525] border-[#dec5a4]';

  return (
    <div className="relative flex shrink-0 flex-col items-center justify-end pr-2 pb-1">
      {/* Live speech bubble right above Pingu */}
      <div
        className={`relative mb-1.5 max-w-[168px] rounded-xl border-2 px-2.5 py-1 text-center text-xs font-bold shadow-[0_6px_16px_rgba(80,54,30,0.18)] transition-colors ${bubbleTone}`}
      >
        <span className="line-clamp-2">{line}</span>
        <span
          className={`absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 ${bubbleTone}`}
          aria-hidden="true"
        />
      </div>

      {/* Chef Pingu peeking behind the cozy winter bakery counter */}
      <div className="relative flex flex-col items-center">
        <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-[#f5e7ce] bg-[#1e2738] shadow-[0_12px_26px_rgba(80,54,30,0.3)] sm:h-32 sm:w-32 lg:h-36 lg:w-36">
          <img
            src={PINGU_IMG}
            alt="Chef Pingu smiling with a wooden whisk"
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover ${animClass}`}
          />
        </div>
        {combo >= 2 && (
          <div className="absolute -bottom-1 rounded-full border border-[#f5e4c6] bg-[#d98a42] px-2.5 py-0.5 font-display text-xs font-bold text-[#fffaf2] shadow-md tabular-nums">
            {combo}x Streak!
          </div>
        )}
      </div>
    </div>
  );
}
