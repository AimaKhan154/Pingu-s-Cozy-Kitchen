import { Lock } from 'lucide-react';
import { INGREDIENTS } from '../game/data';
import { IngredientIcon } from './IngredientIcon';

interface PantryDockProps {
  level: number;
  hintShort: string | null;
  disabled: boolean;
  onAdd: (short: string) => void;
}

export function PantryDock({ level, hintShort, disabled, onAdd }: PantryDockProps) {
  return (
    <section
      aria-label="Baking ingredients pantry"
      className="pantry-shelf relative w-full shrink-0 px-2 pt-1.5 pb-2 sm:px-4"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-4 gap-1 sm:grid-cols-5 sm:gap-1.5 md:grid-cols-7 md:gap-2">
        {INGREDIENTS.map((ing) => {
          const locked = ing.unlock > level;
          const isHint = !locked && hintShort === ing.short;

          return (
            <button
              key={ing.short}
              type="button"
              disabled={locked || disabled}
              onClick={() => onAdd(ing.short)}
              title={
                locked
                  ? `Unlocks at Level ${ing.unlock}`
                  : `Tap to pour ${ing.name} into the bowl`
              }
              className={`pantry-jar group relative flex min-h-[48px] flex-col items-center justify-between rounded-xl px-1 pt-1 pb-0.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#c86b4a] sm:min-h-[62px] sm:px-1.5 sm:pt-1.5 sm:pb-1 ${
                locked
                  ? 'cursor-not-allowed opacity-55 grayscale'
                  : isHint
                    ? 'anim-hint-pulse z-10 -translate-y-0.5 cursor-pointer border-[#c86b4a] ring-2 ring-[#d98462]/70'
                    : 'cursor-pointer hover:-translate-y-0.5 hover:border-[#b99368] active:translate-y-0 active:scale-[0.96]'
              }`}
            >
              {isHint && (
                <span className="absolute -top-2 right-1 rounded-md bg-[#c86b4a] px-1.5 py-0.2 text-[9px] font-bold text-[#fffaf2] shadow">
                  Pour
                </span>
              )}

              <div className="relative flex flex-1 items-center justify-center">
                {locked ? (
                  <div className="flex items-center gap-1 text-[10.5px] font-bold text-[#8a7055]">
                    <Lock className="h-3 w-3" />
                    <span>Lv {ing.unlock}</span>
                  </div>
                ) : (
                  <IngredientIcon
                    short={ing.short}
                    size={30}
                    className="transition-transform duration-150 group-hover:scale-110 group-active:rotate-[-16deg] sm:h-[34px] sm:w-[34px]"
                  />
                )}
              </div>

              <div className="flex w-full flex-col items-center leading-tight">
                <span className="max-w-full truncate text-[10px] font-bold text-[#4a3525] sm:text-[11px]">
                  {ing.name}
                </span>
                {!locked && (
                  <span className="hidden text-[9px] font-medium text-[#8a6d50] md:block">
                    {ing.vesselLabel}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
