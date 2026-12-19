import { Award, Lock, Star, X } from 'lucide-react';
import { IMAP, RECIPES } from '../game/data';
import { IngredientIcon } from './IngredientIcon';

interface RecipeBookModalProps {
  level: number;
  bakedCounts: Record<string, number>;
  totalBaked: number;
  onClose: () => void;
}

export function RecipeBookModal({ level, bakedCounts, totalBaked, onClose }: RecipeBookModalProps) {
  const discovered = RECIPES.filter((r) => (bakedCounts[r.name] ?? 0) > 0).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#5a412c]/38 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Bakery Menu & Pastry Journal"
      onClick={onClose}
    >
      <div
        className="cozy-card flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#d9c2a2] bg-[#f7ecdb]/90 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#4a3525]">
              Baker’s Recipe Book & Journal
            </h2>
            <p className="text-xs font-medium text-[#7c5e43]">
              Timer paused · Pour in any order (exact slip order earns +15% bonus!)
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-bold text-[#6d4c2c]">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#fffaf0] px-2 py-0.5 ring-1 ring-[#dbc3a4]">
                <Award className="h-3.5 w-3.5 text-[#c87d2e]" />
                {discovered}/{RECIPES.length} Recipes Baked
              </span>
              <span className="tabular-nums text-[#8a603b]">
                Total Pastries: {totalBaked}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recipe book"
            className="pantry-jar flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#5a3e28] transition-colors hover:brightness-97"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="custom-scroll grid grid-cols-1 gap-3 overflow-y-auto bg-[#faf1e3] p-4 sm:grid-cols-2 sm:p-6">
          {RECIPES.map((recipe) => {
            const locked = recipe.unlock > level;
            const bakedCount = bakedCounts[recipe.name] ?? 0;
            return (
              <div
                key={recipe.name}
                className={`rounded-2xl border p-3.5 transition-opacity ${
                  locked
                    ? 'border-[#d6c2a8] bg-[#ede2d1]/70 opacity-65'
                    : 'paper-ticket border-[#d4b895] text-[#4a3525]'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`font-display text-base font-bold ${
                        locked ? 'text-[#7c6148]' : 'text-[#4a3525]'
                      }`}
                    >
                      {recipe.name}
                    </span>
                    {locked && (
                      <span className="flex items-center gap-1 rounded-md bg-[#e1d0b8] px-1.5 py-0.5 text-[11px] font-bold text-[#6e523a]">
                        <Lock className="h-3 w-3" /> Lv {recipe.unlock}
                      </span>
                    )}
                    {bakedCount > 0 && (
                      <span className="rounded-md bg-[#e4f2e8] px-1.5 py-0.5 text-[10.5px] font-bold text-[#2f6e4a] tabular-nums">
                        Baked ×{bakedCount}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {Array.from({ length: recipe.stars }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#e3a849] text-[#be8028]" />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {recipe.ing.map((short, idx) => (
                    <div
                      key={`${recipe.name}-${idx}`}
                      className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-bold ${
                        locked
                          ? 'border-[#d3c0a7] bg-[#f5ede0] text-[#7c6148]'
                          : 'border-[#e0ccb0] bg-[#fffdf9] text-[#4a3525] shadow-sm'
                      }`}
                    >
                      <span className={locked ? 'text-[#9c7d60]' : 'text-[#b35a39]'}>
                        {idx + 1}.
                      </span>
                      <IngredientIcon short={short} size={20} />
                      <span>{IMAP[short]?.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
