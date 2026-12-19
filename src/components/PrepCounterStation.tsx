import { Flame, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { IMAP } from '../game/data';
import type { ActiveOrder, FloatPopup } from '../game/usePinguGame';
import { BakingBowlCanvas, type PourEvent } from './BakingBowlCanvas';
import { IngredientIcon } from './IngredientIcon';

interface PrepCounterStationProps {
  bowl: string[];
  isMixed: boolean;
  isMixing: boolean;
  isBaking: boolean;
  pourEvent: PourEvent | null;
  bowlShake: boolean;
  activeOrder: ActiveOrder | null;
  readyOrderId: number | null;
  popups: FloatPopup[];
  onMix: () => void;
  onServe: () => void;
  onUndo: () => void;
  onClear: () => void;
}

export function PrepCounterStation({
  bowl,
  isMixed,
  isMixing,
  isBaking,
  pourEvent,
  bowlShake,
  activeOrder,
  readyOrderId,
  popups,
  onMix,
  onServe,
  onUndo,
  onClear,
}: PrepCounterStationProps) {
  const isReady = readyOrderId !== null;
  const hasMismatch = (() => {
    if (!activeOrder || bowl.length === 0 || isReady) return false;
    const pool: Record<string, number> = {};
    for (const req of activeOrder.recipe.ing) pool[req] = (pool[req] ?? 0) + 1;
    for (const b of bowl) {
      if (!pool[b]) return true;
      pool[b] -= 1;
    }
    return false;
  })();

  const busy = isMixing || isBaking;

  return (
    <div className="relative flex w-full max-w-[1160px] flex-col items-center justify-center gap-1 px-2 sm:px-4">
      {/* Floating feedback popups above the bowl */}
      <div className="pointer-events-none absolute -top-2 left-1/2 z-30 h-0 w-0">
        {popups.map((p) => {
          const color =
            p.tone === 'gold'
              ? 'text-[#b86f16] drop-shadow-[0_2px_4px_rgba(255,250,240,0.95)]'
              : p.tone === 'emerald'
                ? 'text-[#2f724d] drop-shadow-[0_2px_4px_rgba(255,250,240,0.95)]'
                : p.tone === 'coral'
                  ? 'text-[#b53e3e] drop-shadow-[0_2px_4px_rgba(255,250,240,0.95)]'
                  : 'text-[#6c4f35] drop-shadow-[0_2px_4px_rgba(255,250,240,0.95)]';
          return (
            <div
              key={p.id}
              className={`anim-float-up font-display whitespace-nowrap font-bold ${
                p.large ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-xl'
              } ${color}`}
              style={{ marginLeft: p.offsetX }}
            >
              {p.text}
            </div>
          );
        })}
      </div>

      {/* Main horizontal prep arrangement (stays side-by-side even on phones so Bake is always right next to the bowl!) */}
      <div className="flex w-full items-center justify-center gap-1.5 sm:gap-5 md:gap-8">
        {/* Left: Undo & Clear */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={bowl.length === 0 || busy}
            title="Remove last ingredient (Backspace)"
            className="pantry-jar flex min-h-[42px] min-w-[68px] items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold text-[#5a3e28] transition-all hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[44px] sm:min-w-[100px] sm:gap-1.5 sm:rounded-2xl sm:px-3.5 sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#8a603b] sm:h-4 sm:w-4" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={bowl.length === 0 || busy}
            title="Clear bowl (C)"
            className="pantry-jar flex min-h-[42px] min-w-[68px] items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold text-[#9c4242] transition-all hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[44px] sm:min-w-[100px] sm:gap-1.5 sm:rounded-2xl sm:px-3.5 sm:text-sm"
          >
            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Clear</span>
          </button>
        </div>

        {/* Center: Live Pouring & Accumulating Ceramic Mixing Bowl */}
        <div className="flex shrink-0 flex-col items-center">
          <BakingBowlCanvas
            bowl={bowl}
            isMixed={isMixed}
            isMixing={isMixing}
            isBaking={isBaking}
            pourEvent={pourEvent}
            bowlShake={bowlShake}
            isReady={isReady}
            hasMismatch={hasMismatch}
          />
        </div>

        {/* Right: Whisk (Mix) & Cozy Brick Oven (Bake!) */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onMix}
            disabled={bowl.length === 0 || isMixed || busy}
            title="Whisk ingredients smoothly (X)"
            className={`flex min-h-[44px] min-w-[82px] items-center justify-center gap-1 rounded-xl border-2 px-2 font-display text-xs font-bold transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[48px] sm:min-w-[138px] sm:gap-2 sm:rounded-2xl sm:px-4 sm:text-base ${
              isReady && !isMixed && !busy
                ? 'anim-hint-pulse border-[#c86b4a] bg-[#f7d8b5] text-[#5c3018]'
                : isMixed
                  ? 'border-[#5a9171]/60 bg-[#e4f0e7] text-[#326146]'
                  : 'pantry-jar border-[#d4b692] text-[#5a3e28] hover:-translate-y-0.5'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span>{isMixing ? 'Mixing...' : isMixed ? 'Mixed ✓' : 'Whisk'}</span>
          </button>

          <button
            type="button"
            onClick={onServe}
            disabled={bowl.length === 0 || busy}
            title="Open the Cozy Brick Oven & bake (Enter)"
            className={`flex min-h-[48px] min-w-[82px] items-center justify-center gap-1 rounded-xl border-2 px-2 font-display text-xs font-bold transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[50px] sm:min-w-[138px] sm:gap-2 sm:rounded-2xl sm:px-4 sm:text-base ${
              isReady && !busy
                ? 'anim-oven-glow border-[#427d5a] bg-gradient-to-b from-[#64a87e] to-[#46845e] text-white cursor-pointer'
                : 'border-[#9e4c30] bg-gradient-to-b from-[#d97b59] to-[#be5f3e] text-[#fffaf2] shadow-[0_3px_0_#8e4026] hover:brightness-105 cursor-pointer'
            }`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span>
              {isBaking
                ? 'Baking...'
                : isReady
                  ? 'Bake!'
                  : 'Bake'}
            </span>
          </button>
        </div>
      </div>

      {/* Unmistakable visible bowl contents strip */}
      <div className="flex min-h-[30px] max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-[#d6bfa0] bg-[#fffaf1]/94 px-2.5 py-0.5 shadow-sm sm:min-h-[32px] sm:gap-1.5 sm:rounded-2xl sm:px-3 sm:py-1">
        {bowl.length === 0 ? (
          <span className="text-center text-[11px] font-semibold text-[#8c7054] sm:text-xs">
            {activeOrder
              ? `Next: ${activeOrder.recipe.name} (${activeOrder.recipe.ing.map((s) => IMAP[s]?.name).join(' + ')})`
              : 'Bowl empty · Pick a recipe slip'}
          </span>
        ) : (
          <>
            <span className="mr-0.5 text-[10.5px] font-bold text-[#7a5b3e] sm:text-[11px]">In bowl:</span>
            {(() => {
              const pool: Record<string, number> = {};
              if (activeOrder) {
                for (const req of activeOrder.recipe.ing) pool[req] = (pool[req] ?? 0) + 1;
              }
              return bowl.map((short, idx) => {
                let ok = true;
                if (activeOrder && !isReady) {
                  if (pool[short]) pool[short] -= 1;
                  else ok = false;
                }
                return (
                  <div
                    key={`${short}-${idx}`}
                    className={`flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10.5px] font-bold sm:text-[11px] ${
                      isReady
                        ? 'border-[#5c9e76] bg-[#e2f2e7] text-[#285a3d]'
                        : ok
                          ? 'border-[#dac2a2] bg-[#f8efe0] text-[#4a3525]'
                          : 'border-[#d47a7a] bg-[#fce8e8] text-[#8d2c2c]'
                    }`}
                  >
                    <IngredientIcon short={short} size={16} />
                    <span>{IMAP[short]?.name ?? short}</span>
                  </div>
                );
              });
            })()}
            {isReady && !busy && (
              <button
                type="button"
                onClick={onServe}
                className="ml-0.5 rounded-lg bg-[#46845e] px-2 py-0.5 text-[10.5px] font-bold text-white shadow-sm hover:brightness-105 sm:text-[11px]"
              >
                {isMixed ? 'Open Oven →' : 'Whisk & Bake →'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
