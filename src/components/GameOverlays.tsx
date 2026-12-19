import { ArrowRight, Play, RotateCcw, Star, Trophy } from 'lucide-react';
import { INGREDIENTS, LEVEL_CONFIG, RECIPES } from '../game/data';
import type { Records, SummaryInfo } from '../game/usePinguGame';
import { IngredientIcon } from './IngredientIcon';

const PINGU_IMG = '/src/assets/images/pingu_chef_mascot_1797686051339.jpg';

interface TitleOverlayProps {
  startLevel: number;
  setStartLevel: (lv: number) => void;
  records: Records;
  onStart: () => void;
}

export function TitleOverlay({ startLevel, setStartLevel, records, onStart }: TitleOverlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#f3e8d8]/35 p-4 backdrop-blur-[2px]">
      <div className="cozy-card flex w-full max-w-3xl flex-col items-center gap-6 rounded-[2rem] p-6 sm:p-8 md:flex-row md:items-center md:gap-8">
        {/* Mascot portrait */}
        <div className="relative flex shrink-0 flex-col items-center">
          <div className="anim-pingu-idle relative h-40 w-40 overflow-hidden rounded-full border-4 border-[#e5c9a3] bg-[#1e2738] shadow-[0_16px_36px_rgba(84,56,30,0.24)] sm:h-52 sm:w-52">
            <img
              src={PINGU_IMG}
              alt="Chef Pingu wearing a white toque hat and coral scarf"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          {records.bestScore > 0 && (
            <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#8a5d32] tabular-nums">
              <Trophy className="h-3.5 w-3.5 text-[#c87d2e]" />
              Best {records.bestScore.toLocaleString()} · Streak {records.bestCombo}x
            </div>
          )}
        </div>

        {/* Title & CTA */}
        <div className="flex flex-1 flex-col items-center text-center md:items-start md:text-left">
          <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-[#4a3525] sm:text-5xl">
            Pingu’s Cozy Kitchen
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6d5139] sm:text-base">
            Watch the snow fall outside, read each cream order slip, pour ingredients into the bowl in order, whisk it smooth, and bake warm winter treats!
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-xs font-bold text-[#a45c3c] md:justify-start">
            <span>1. Pick a slip</span>
            <span aria-hidden="true">→</span>
            <span>2. Pour into bowl</span>
            <span aria-hidden="true">→</span>
            <span>3. Whisk & bake</span>
          </div>

          <div className="mt-5 w-full">
            <div className="mb-1.5 text-xs font-bold text-[#7c5c41]">Starting level</div>
            <div className="flex flex-wrap justify-center gap-1.5 md:justify-start">
              {LEVEL_CONFIG.map((cfg, idx) => {
                const lv = idx + 1;
                const active = startLevel === lv;
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setStartLevel(lv)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? 'border-[#c86b4a] bg-[#f7dec6] text-[#5e2f18] shadow-sm'
                        : 'border-[#d6bfa0] bg-[#fffaf1] text-[#7a5d43] hover:bg-[#f4e8d6]'
                    }`}
                    title={`${cfg.label} · Target ${cfg.target} pts`}
                  >
                    Lv {lv}
                  </button>
                );
              })}
            </div>
            <div className="mt-1.5 text-xs font-medium text-[#7c5c41]">
              {LEVEL_CONFIG[startLevel - 1].label} · Goal{' '}
              <span className="font-bold text-[#a45c3c] tabular-nums">
                {LEVEL_CONFIG[startLevel - 1].target} pts
              </span>{' '}
              in {LEVEL_CONFIG[startLevel - 1].duration}s
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="font-display mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#9e4c30] bg-gradient-to-b from-[#d97b59] to-[#be5f3e] px-8 text-lg font-bold text-[#fffaf2] shadow-[0_5px_0_#8e4026,0_12px_24px_rgba(110,60,30,0.28)] transition-all hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_#8e4026] sm:w-auto"
          >
            <Play className="h-5 w-5 fill-[#fffaf2]" />
            <span>Open Bakery</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function PauseOverlay({ onResume, onRestart, onTitle }: PauseOverlayProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#5a412c]/35 p-4 backdrop-blur-sm">
      <div className="cozy-card flex w-full max-w-sm flex-col items-center rounded-3xl p-7 text-center">
        <h2 className="font-display text-3xl font-bold text-[#4a3525]">Bakery Paused</h2>
        <p className="mt-1.5 text-sm text-[#7a5d43]">Your dough and slips are resting safely.</p>
        <div className="mt-6 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="font-display flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-[#427d5a] bg-gradient-to-b from-[#64a87e] to-[#46845e] font-bold text-white shadow-[0_4px_0_#316244] transition-all hover:brightness-105 active:translate-y-0.5"
          >
            <Play className="h-4 w-4 fill-white" /> Resume Baking
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="pantry-jar flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#5a3e28] transition-colors hover:brightness-97"
          >
            <RotateCcw className="h-4 w-4 text-[#8a603b]" /> Restart Level
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="h-10 text-sm font-semibold text-[#7d5e43] transition-colors hover:text-[#4a3525]"
          >
            Back to Title
          </button>
        </div>
      </div>
    </div>
  );
}

interface LevelCompleteOverlayProps {
  level: number;
  levelEarned: number;
  target: number;
  onNext: () => void;
}

export function LevelCompleteOverlay({
  level,
  levelEarned,
  target,
  onNext,
}: LevelCompleteOverlayProps) {
  const nextLv = Math.min(5, level + 1);
  const newIngs = INGREDIENTS.filter((i) => i.unlock === nextLv);
  const newRecipes = RECIPES.filter((r) => r.unlock === nextLv);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#5a412c]/38 p-4 backdrop-blur-sm">
      <div className="cozy-card flex w-full max-w-lg flex-col items-center rounded-[2rem] border-[#6ca883] p-7 text-center">
        <div className="text-xs font-bold tracking-wide text-[#397350]">Level {level} Complete</div>
        <h2 className="font-display mt-1 text-4xl font-bold text-[#4a3525]">
          {LEVEL_CONFIG[level - 1].label}
        </h2>
        <p className="mt-2 text-sm text-[#6d5139] tabular-nums">
          Earned <span className="font-bold text-[#b86f16]">{levelEarned} pts</span> (goal {target} pts)
        </p>

        <div className="mt-5 w-full rounded-2xl border border-[#d6bfa0] bg-[#fffaf1] p-4 text-left shadow-inner">
          <div className="text-xs font-bold text-[#8a5d32]">
            Stocking the pantry for Level {nextLv} — {LEVEL_CONFIG[nextLv - 1].label}
          </div>
          {newIngs.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {newIngs.map((ing) => (
                <div
                  key={ing.short}
                  className="flex items-center gap-1.5 rounded-xl border border-[#dcc6a8] bg-[#f7ecdb] px-2.5 py-1.5 text-xs font-bold text-[#4a3525]"
                >
                  <IngredientIcon short={ing.short} size={22} />
                  <span>{ing.name}</span>
                </div>
              ))}
            </div>
          )}
          {newRecipes.length > 0 && (
            <div className="mt-2.5 text-xs font-medium text-[#75583e]">
              New bakery slips: {newRecipes.map((r) => r.name).join(', ')}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onNext}
          className="font-display mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#427d5a] bg-gradient-to-b from-[#64a87e] to-[#46845e] px-8 text-lg font-bold text-white shadow-[0_5px_0_#316244] transition-all hover:brightness-105 active:translate-y-0.5"
        >
          <span>Start Level {nextLv}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

interface SummaryOverlayProps {
  won: boolean;
  score: number;
  stars: number;
  level: number;
  bestCombo: number;
  records: Records;
  summary: SummaryInfo;
  onPlayAgain: () => void;
  onTitle: () => void;
}

export function SummaryOverlay({
  won,
  score,
  stars,
  level,
  bestCombo,
  records,
  summary,
  onPlayAgain,
  onTitle,
}: SummaryOverlayProps) {
  const gradeColors: Record<SummaryInfo['grade'], string> = {
    S: 'text-[#8c520d] border-[#dca24e] bg-[#fdf1d6]',
    A: 'text-[#285e3f] border-[#6ca883] bg-[#e6f3ea]',
    B: 'text-[#2d5b7a] border-[#78a8c7] bg-[#e6f1f8]',
    C: 'text-[#8f4c24] border-[#d99464] bg-[#fcefdf]',
    D: 'text-[#8c3232] border-[#d48282] bg-[#fbeaea]',
    F: 'text-[#8c2d2d] border-[#cc6f6f] bg-[#f9e1e1]',
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#5a412c]/40 p-4 backdrop-blur-sm">
      <div
        className={`cozy-card flex w-full max-w-xl flex-col items-center rounded-[2rem] p-7 text-center ${
          won ? 'border-[#6ca883]' : 'border-[#d69188]'
        }`}
      >
        <div
          className={`mb-3 h-24 w-24 overflow-hidden rounded-full border-4 bg-[#1e2738] shadow-xl ${
            won ? 'anim-pingu-happy border-[#6ca883]' : 'anim-pingu-sad border-[#d48282]'
          }`}
        >
          <img
            src={PINGU_IMG}
            alt="Chef Pingu"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <h2
          className={`font-display text-3xl font-bold sm:text-4xl ${
            won ? 'text-[#2f6e4a]' : 'text-[#9e3f3f]'
          }`}
        >
          {won ? 'Master Baker Victory!' : 'Shift Over'}
        </h2>
        <p className="mt-1.5 text-base font-bold text-[#4a3525]">{summary.headline}</p>
        <p className="mt-0.5 text-xs font-medium text-[#75583e]">{summary.subtitle}</p>

        <div className="mt-5 flex w-full items-center gap-3 rounded-2xl border border-[#d6bfa0] bg-[#fffaf1] p-4 shadow-inner">
          <div
            className={`font-display flex h-18 w-18 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${gradeColors[summary.grade]}`}
          >
            <span className="text-3xl leading-none font-bold">{summary.grade}</span>
            <span className="mt-0.5 text-[10px] font-bold">Grade</span>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-3 text-left sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-semibold text-[#84674c]">Score</div>
              <div className="font-display text-xl font-bold text-[#b86f16] tabular-nums">
                {score.toLocaleString()}
              </div>
              {summary.newBestScore && (
                <div className="text-[10px] font-bold text-[#33704c]">New best!</div>
              )}
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#84674c]">Stars</div>
              <div className="font-display flex items-center gap-1 text-xl font-bold text-[#4a3525] tabular-nums">
                <Star className="h-4 w-4 fill-[#e3a849] text-[#be8028]" />
                {stars}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#84674c]">Level / Streak</div>
              <div className="font-display text-xl font-bold text-[#4a3525] tabular-nums">
                Lv {level} · {bestCombo}x
              </div>
            </div>
          </div>
        </div>

        <div className="mt-2 text-xs font-medium text-[#7c5e43] tabular-nums">
          All-time best: {records.bestScore.toLocaleString()} pts · Best streak: {records.bestCombo}x · Total baked: {records.totalBaked}
        </div>

        <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onPlayAgain}
            className="font-display flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#9e4c30] bg-gradient-to-b from-[#d97b59] to-[#be5f3e] text-base font-bold text-[#fffaf2] shadow-[0_5px_0_#8e4026] transition-all hover:brightness-105 active:translate-y-0.5"
          >
            <RotateCcw className="h-4 w-4" /> Play Again
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="pantry-jar flex h-12 items-center justify-center rounded-2xl px-6 text-sm font-bold text-[#5a3e28] transition-colors hover:brightness-97"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
