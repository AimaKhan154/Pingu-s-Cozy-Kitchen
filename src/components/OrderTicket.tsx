import { Check, Flame, Star, X } from 'lucide-react';
import { IMAP } from '../game/data';
import type { ActiveOrder } from '../game/usePinguGame';
import { IngredientIcon } from './IngredientIcon';

interface OrderTicketProps {
  order: ActiveOrder;
  isActive: boolean;
  isReady: boolean;
  bowl: string[];
  tiltDeg: number;
  onSelect: (id: number) => void;
  onBake: (id: number) => void;
}

export function OrderTicket({
  order,
  isActive,
  isReady,
  bowl,
  tiltDeg,
  onSelect,
  onBake,
}: OrderTicketProps) {
  const ratio = Math.max(0, Math.min(1, order.remain / order.total));
  const urgent = order.status === 'active' && ratio < 0.3;
  const warn = order.status === 'active' && ratio >= 0.3 && ratio < 0.55;

  const timerBar = isReady
    ? 'bg-[#4f916a]'
    : urgent
      ? 'bg-[#c9534f]'
      : warn
        ? 'bg-[#d98d44]'
        : 'bg-[#8f6c4a]';

  // Flexible multiset match check so ingredients check off regardless of pour order!
  const matchedIndices = new Set<number>();
  const bowlPool = [...bowl];
  order.recipe.ing.forEach((reqShort, idx) => {
    const pos = bowlPool.indexOf(reqShort);
    if (pos >= 0) {
      matchedIndices.add(idx);
      bowlPool.splice(pos, 1);
    }
  });
  const hasExtraWrong = isActive && bowlPool.length > 0;
  const nextMissingIdx = order.recipe.ing.findIndex((_, idx) => !matchedIndices.has(idx));
  const compact = order.recipe.ing.length >= 4;

  const handleClick = () => {
    if (order.status !== 'active') return;
    if (isReady) {
      onBake(order.id);
    } else {
      onSelect(order.id);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={order.status !== 'active'}
      style={{
        ['--ticket-tilt' as string]: `${tiltDeg}deg`,
        transform: `rotate(${isActive || isReady ? 0 : tiltDeg}deg)`,
      }}
      className={`anim-ticket-drop group relative flex w-[160px] shrink-0 flex-col items-center focus-visible:outline-2 focus-visible:outline-[#c86b4a] transition-transform duration-150 ${
        order.status === 'done'
          ? 'opacity-65 scale-90 -translate-y-3'
          : order.status === 'failed'
            ? 'opacity-60 scale-90'
            : isReady
              ? 'z-20 -translate-y-0.5 scale-[1.03] cursor-pointer'
              : isActive
                ? 'z-10 scale-[1.01]'
                : 'hover:z-10 hover:scale-[1.02]'
      } sm:w-[186px]`}
    >
      {/* Brushed brass clip gripping the pale birch rail */}
      <div className="relative z-20 -mb-2 flex flex-col items-center" aria-hidden="true">
        <div className="h-3 w-6 rounded-t-sm border border-[#9d774a] bg-gradient-to-b from-[#f3dfb8] via-[#d5b17a] to-[#a9814f] shadow-sm" />
        <div className="h-1.5 w-9 rounded-sm bg-gradient-to-b from-[#f8ebd0] to-[#b9935f] shadow" />
      </div>

      {/* Physical serrated cream cotton order slip */}
      <div
        className={`paper-ticket ticket-tear relative flex w-full flex-col rounded-t-[4px] border-x border-t px-2 pt-2.5 pb-3.5 text-left transition-all sm:px-2.5 ${
          isReady
            ? 'border-[#4f916a] ring-3 ring-[#69ad84]/65'
            : isActive
              ? 'border-[#c86b4a] ring-2 ring-[#d98a64]/55'
              : urgent
                ? 'border-[#c9534f] ring-2 ring-[#d97774]/50'
                : 'border-[#c9ae8c]/85'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-1 border-b border-dashed border-[#c9b090] pb-0.5">
          <span className="font-display truncate text-[12.5px] leading-tight font-bold text-[#4a3525] sm:text-[13.5px]">
            {order.recipe.name}
          </span>
          <div className="flex shrink-0 items-center gap-0.5 pt-0.5" aria-label={`${order.recipe.stars} stars`}>
            {Array.from({ length: order.recipe.stars }).map((_, i) => (
              <Star key={i} className="h-2.5 w-2.5 fill-[#e3a849] text-[#be8028] sm:h-3 sm:w-3" />
            ))}
          </div>
        </div>

        {/* Status / seconds line */}
        <div className="mt-0.5 flex items-center justify-between text-[10px] font-bold">
          <span
            className={
              order.status === 'done'
                ? 'text-[#397350]'
                : order.status === 'failed'
                  ? 'text-[#a63d3d]'
                  : isReady
                    ? 'text-[#397350]'
                    : isActive
                      ? hasExtraWrong
                        ? 'text-[#b5413e]'
                        : 'text-[#b35a39]'
                      : urgent
                        ? 'text-[#b5413e]'
                        : 'text-[#876d54]'
            }
          >
            {order.status === 'done'
              ? '✓ Baked'
              : order.status === 'failed'
                ? '✕ Expired'
                : isReady
                  ? 'Ready! Click to bake'
                  : isActive
                    ? hasExtraWrong
                      ? 'Check bowl!'
                      : 'Active slip'
                    : 'Tap to track'}
          </span>
          {order.status === 'active' && (
            <span className={`tabular-nums ${urgent ? 'text-[#b5413e]' : 'text-[#6c4f35]'}`}>
              {Math.ceil(order.remain)}s
            </span>
          )}
        </div>

        {/* Ordered ingredient checklist */}
        <div className={`mt-1.5 flex items-center justify-center ${compact ? 'gap-0.5' : 'gap-1'}`}>
          {order.recipe.ing.map((short, idx) => {
            const ingName = IMAP[short]?.name ?? short;
            const showMatch = isActive || isReady || matchedIndices.size > 0;
            const isMatched = showMatch && matchedIndices.has(idx);
            const isWrong = isActive && hasExtraWrong && !isMatched;
            const isNext = isActive && !hasExtraWrong && idx === nextMissingIdx;

            return (
              <div
                key={`${order.id}-${idx}`}
                title={`${idx + 1}. ${ingName}`}
                className={`relative flex min-w-0 flex-1 flex-col items-center rounded-lg border px-0.5 py-0.5 transition-all ${
                  isMatched
                    ? 'border-[#5c9e76] bg-[#e4f2e8]'
                    : isWrong
                      ? 'border-[#c96262] bg-[#fbeaea]'
                      : isNext
                        ? 'border-[#c86b4a] bg-[#faeadb] shadow-[0_0_0_1.5px_rgba(200,107,74,0.3)]'
                        : 'border-[#dbc7ab] bg-[#fffdf9]/90'
                }`}
              >
                <span
                  className={`absolute -top-1.5 -left-1 flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-bold text-[#fffaf2] shadow ${
                    isMatched
                      ? 'bg-[#46845e]'
                      : isWrong
                        ? 'bg-[#b5413e]'
                        : isNext
                          ? 'bg-[#c86b4a]'
                          : 'bg-[#8a6d52]'
                  }`}
                >
                  {isMatched ? (
                    <Check className="h-2 w-2 stroke-[3]" />
                  ) : isWrong ? (
                    <X className="h-2 w-2 stroke-[3]" />
                  ) : (
                    idx + 1
                  )}
                </span>
                <IngredientIcon short={short} size={compact ? 20 : 23} />
                <span className="max-w-full truncate text-[8px] font-bold text-[#5a3e28]">
                  {ingName}
                </span>
              </div>
            );
          })}
        </div>

        {/* Clickable BAKE NOW action strip right on ready tickets */}
        {isReady ? (
          <div className="mt-1.5 flex items-center justify-center gap-1 rounded-lg bg-[#46845e] py-1 font-display text-[11px] font-bold tracking-wide text-white shadow-sm">
            <Flame className="h-3 w-3" />
            <span>BAKE NOW!</span>
          </div>
        ) : (
          /* Urgency timer bar */
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#6d4f34]/15">
            <div
              className={`h-full rounded-full transition-all duration-100 ${timerBar}`}
              style={{ width: `${order.status === 'active' ? ratio * 100 : 0}%` }}
            />
          </div>
        )}
      </div>
    </button>
  );
}
