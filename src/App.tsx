import {
  BookOpen,
  Clock,
  Cookie,
  Heart,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AmbientLayer } from './components/AmbientLayer';
import {
  LevelCompleteOverlay,
  PauseOverlay,
  SummaryOverlay,
  TitleOverlay,
} from './components/GameOverlays';
import { OrderTicket } from './components/OrderTicket';
import { OvenBakeModal } from './components/OvenBakeModal';
import { PantryDock } from './components/PantryDock';
import { PinguCompanion } from './components/PinguCompanion';
import { PrepCounterStation } from './components/PrepCounterStation';
import { RecipeBookModal } from './components/RecipeBookModal';
import { MAX_FAILS, usePinguGame } from './game/usePinguGame';

const PINGU_MINI = '/src/assets/images/pingu_chef_mascot_1797686051339.jpg';

const BAKERY_WINDOW_BG = '/src/assets/images/cozy_winter_bakery_window_1797686641662.jpg';
const MARBLE_COUNTER_BG = '/src/assets/images/beige_marble_baking_counter_1797686646581.jpg';
const TICKET_TILTS = [-1.4, 0.9, -0.7, 1.3];

export default function App() {
  const game = usePinguGame();

  const goalRatio = Math.min(1, game.levelScore / Math.max(1, game.levelTarget));
  const timerRatio = Math.max(0, Math.min(1, game.timeRemain / Math.max(1, game.levelDuration)));
  const timerUrgent = game.timeRemain <= 12 && game.phase === 'PLAYING';
  const livesLeft = Math.max(0, MAX_FAILS - game.fails);

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-[#f4eadb] select-none">
      {/* Slim Warm Cream & Birch Top HUD Bar */}
      <header className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-2 border-b-2 border-[#dbc3a4] bg-[#fbf4e8]/95 px-2.5 text-[#4a3525] shadow-sm backdrop-blur-sm sm:gap-3 sm:px-4 lg:px-5">
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <span className="font-display text-sm font-bold tracking-tight text-[#4a3525] sm:text-lg">
            Pingu’s Cozy Kitchen
          </span>
          {game.phase !== 'TITLE' && (
            <span className="hidden rounded-md border border-[#d6bfa0] bg-[#f4e6d0] px-1.5 py-0.5 text-[11px] font-bold text-[#7c5633] sm:inline">
              Lv {game.level}
            </span>
          )}
        </div>

        {/* Center live stats */}
        {game.phase !== 'TITLE' && (
          <div className="flex items-center gap-2.5 text-xs sm:gap-5 sm:text-sm">
            {/* Score + goal bar */}
            <div className="flex items-center gap-2">
              <div className="flex flex-col leading-none">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display text-sm font-bold text-[#b86f16] sm:text-base">
                    {game.score.toLocaleString()}
                  </span>
                  <span className="hidden text-[10px] font-semibold text-[#7d5e43] md:inline">
                    goal {game.levelScore}/{game.levelTarget}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-[#d8c3a8]/60 sm:w-28">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#d98a42] to-[#569a71] transition-all duration-200"
                    style={{ width: `${goalRatio * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Stars & Baked count */}
            <div className="hidden items-center gap-2.5 font-bold text-[#5a3e28] tabular-nums sm:flex">
              <span className="flex items-center gap-1" title="Stars earned">
                <Star className="h-4 w-4 fill-[#e3a849] text-[#be8028]" />
                <span>{game.stars}</span>
              </span>
              <span className="flex items-center gap-1 text-[#7a4f2c]" title="Pastries baked this run">
                <Cookie className="h-3.5 w-3.5 text-[#b36835]" />
                <span>{game.totalBakedRun}</span>
              </span>
            </div>

            {/* Lives */}
            <div
              className="flex items-center gap-0.5 sm:gap-1"
              title={`${livesLeft} orders left before shift over`}
              aria-label={`${livesLeft} lives remaining`}
            >
              {Array.from({ length: MAX_FAILS }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-3.5 w-3.5 transition-all sm:h-4 sm:w-4 ${
                    idx < livesLeft ? 'fill-[#c85d56] text-[#a9423c]' : 'text-[#d4bfa4]'
                  }`}
                />
              ))}
            </div>

            {/* Timer */}
            <div
              className={`flex items-center gap-1 font-display text-xs font-bold tabular-nums sm:text-base ${
                timerUrgent ? 'animate-pulse text-[#b53e3e]' : 'text-[#4a3525]'
              }`}
              title="Time remaining in level"
            >
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#8a603b]" />
              <span>{Math.ceil(game.timeRemain)}s</span>
              <div className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-[#d8c3a8]/60 lg:block">
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    timerUrgent ? 'bg-[#c9534f]' : timerRatio < 0.45 ? 'bg-[#d98d44]' : 'bg-[#569a71]'
                  }`}
                  style={{ width: `${timerRatio * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Right utility controls */}
        <div className="flex shrink-0 items-center gap-1">
          {game.phase !== 'TITLE' && (
            <>
              <button
                type="button"
                onClick={() => game.setShowHints((h) => !h)}
                aria-label={game.showHints ? 'Hide next-step guide' : 'Show next-step guide'}
                title={game.showHints ? 'Next-step highlight: ON' : 'Next-step highlight: OFF'}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  game.showHints
                    ? 'border-[#c86b4a] bg-[#faeadb] text-[#a85030]'
                    : 'border-[#d6bfa0] bg-[#fffaf1] text-[#7a5d43] hover:bg-[#f4e8d6]'
                }`}
              >
                <Lightbulb className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => game.setRecipeBookOpen(true)}
                aria-label="Open recipe book"
                title="Recipe book (pauses timer)"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6bfa0] bg-[#fffaf1] text-[#6d5139] transition-colors hover:bg-[#f4e8d6]"
              >
                <BookOpen className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={game.togglePause}
                aria-label={game.phase === 'PAUSED' ? 'Resume game' : 'Pause game'}
                title={game.phase === 'PAUSED' ? 'Resume (P)' : 'Pause (P)'}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6bfa0] bg-[#fffaf1] text-[#6d5139] transition-colors hover:bg-[#f4e8d6]"
              >
                {game.phase === 'PAUSED' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => game.startGame(game.level)}
                aria-label="Restart level"
                title="Restart level (R)"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6bfa0] bg-[#fffaf1] text-[#6d5139] transition-colors hover:bg-[#f4e8d6]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={game.toggleMute}
            aria-label={game.muted ? 'Unmute audio' : 'Mute audio'}
            title={game.muted ? 'Unmute (M)' : 'Mute (M)'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6bfa0] bg-[#fffaf1] text-[#6d5139] transition-colors hover:bg-[#f4e8d6]"
          >
            {game.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Two-Tier Cozy Winter Bakery Stage */}
      <div
        className={`relative flex min-h-0 flex-1 flex-col transition-all duration-300 ${
          game.phase === 'TITLE' ? 'pointer-events-none opacity-80 blur-[1px]' : 'opacity-100'
        }`}
      >
        {/* TIER 1: Snowy Winter Bakery Window + Birch Ticket Rail + Chef Pingu */}
        <section className="relative flex min-h-[152px] flex-[0.76] flex-col overflow-hidden sm:min-h-[184px] sm:flex-[0.82]">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${BAKERY_WINDOW_BG}")` }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fff7ea]/25 via-transparent to-[#e8d5bc]/45"
            aria-hidden="true"
          />
          <AmbientLayer />

          {/* Pale birch wood overhead order ticket rail */}
          <div className="birch-rail relative z-20 mx-auto mt-1.5 h-3 w-[98%] max-w-[1440px] rounded-full sm:mt-2 sm:h-3.5" aria-hidden="true" />

          {/* Hanging cream paper tickets + Chef Pingu peeking behind the counter */}
          <div className="relative z-10 mx-auto -mt-2 flex w-full max-w-[1440px] flex-1 items-start justify-between gap-2 px-2 sm:gap-3 sm:px-5">
            {/* Hanging ticket row */}
            <div className="custom-scroll flex flex-1 items-start gap-2 overflow-x-auto pt-0 pb-1.5 sm:gap-3">
              {game.orders.length === 0 ? (
                <div className="paper-ticket mt-3 rounded-md border border-[#c9ae8c] px-5 py-4 font-display text-sm font-semibold text-[#6d5139] shadow-md">
                  Waiting for next bakery slip...
                </div>
              ) : (
                game.orders.slice(0, 4).map((order, idx) => (
                  <OrderTicket
                    key={order.id}
                    order={order}
                    isActive={game.activeOrder?.id === order.id && order.status === 'active'}
                    isReady={game.readyOrderId === order.id}
                    bowl={game.bowl}
                    tiltDeg={TICKET_TILTS[idx % TICKET_TILTS.length]}
                    onSelect={(id) => game.setActiveOrderId(id)}
                    onBake={(id) => game.serveBowl(id)}
                  />
                ))
              )}
            </div>

            {/* Chef Pingu peeking behind the bakery counter */}
            <div className="hidden self-end md:flex">
              <PinguCompanion
                mood={game.pinguMood}
                line={game.pinguLine}
                level={game.level}
                levelLabel={game.levelLabel}
                combo={game.combo}
              />
            </div>
          </div>
        </section>

        {/* Pale birch molding divider edge */}
        <div
          className="relative z-20 h-2 w-full shrink-0 border-y border-[#c7ab87] bg-gradient-to-b from-[#ead8be] to-[#cfb088] shadow-sm"
          aria-hidden="true"
        />

        {/* TIER 2: Warm Beige Marble Baking Counter + Pouring Bowl + Pantry Jar Shelf */}
        <section className="relative flex min-h-0 flex-[1.35] flex-col justify-between overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${MARBLE_COUNTER_BG}")` }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fffaf0]/35 via-transparent to-[#d9c1a1]/45"
            aria-hidden="true"
          />

          {/* Compact Pingu reaction pill on mobile */}
          <div className="relative z-10 flex items-center justify-center pt-1 md:hidden">
            <div className="flex items-center gap-1.5 rounded-full border border-[#d6bfa0] bg-[#fffaf1]/92 py-0.5 pr-2.5 pl-0.5 shadow-sm">
              <img
                src={PINGU_MINI}
                alt="Chef Pingu"
                className="h-5 w-5 rounded-full border border-[#e5c9a3] object-cover"
              />
              <span className="text-[10.5px] font-bold text-[#4a3525]">{game.pinguLine}</span>
              {game.combo >= 2 && (
                <span className="rounded-full bg-[#d98a42] px-1.5 py-0 text-[9.5px] font-bold text-white tabular-nums">
                  {game.combo}x
                </span>
              )}
            </div>
          </div>

          {/* Center Prep Station: Live Pouring Ceramic Bowl + Controls + Bowl Contents Strip */}
          <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-y-auto py-0.5 sm:py-1">
            <PrepCounterStation
              bowl={game.bowl}
              isMixed={game.isMixed}
              isMixing={game.isMixing}
              isBaking={game.isBaking}
              pourEvent={game.pourEvent}
              bowlShake={game.bowlShake}
              activeOrder={game.activeOrder}
              readyOrderId={game.readyOrderId}
              popups={game.popups}
              onMix={() => game.mixBowl()}
              onServe={() => game.serveBowl()}
              onUndo={game.undoIngredient}
              onClear={game.clearBowl}
            />
          </div>

          {/* Bottom Cream Ceramic Pantry Shelf (tap-to-pour ingredients) */}
          <div className="relative z-10 shrink-0">
            <PantryDock
              level={game.level}
              hintShort={game.hintShort}
              disabled={game.phase !== 'PLAYING' || game.recipeBookOpen || game.isMixing || game.isBaking || Boolean(game.ovenSession)}
              onAdd={game.addIngredient}
            />
          </div>
        </section>
      </div>

      {/* Overlays */}
      {game.phase === 'TITLE' && (
        <TitleOverlay
          startLevel={game.startLevel}
          setStartLevel={game.setStartLevel}
          records={game.records}
          onStart={() => game.startGame(game.startLevel)}
        />
      )}

      {game.phase === 'PAUSED' && !game.recipeBookOpen && (
        <PauseOverlay
          onResume={game.togglePause}
          onRestart={() => game.startGame(game.level)}
          onTitle={game.returnToTitle}
        />
      )}

      {game.phase === 'LEVEL_COMPLETE' && (
        <LevelCompleteOverlay
          level={game.level}
          levelEarned={game.lastLevelEarned}
          target={game.levelTarget}
          onNext={game.goToNextLevel}
        />
      )}

      {(game.phase === 'VICTORY' || game.phase === 'GAME_OVER') && game.summary && (
        <SummaryOverlay
          won={game.phase === 'VICTORY'}
          score={game.score}
          stars={game.stars}
          level={game.level}
          bestCombo={game.bestComboRun}
          records={game.records}
          summary={game.summary}
          onPlayAgain={() => game.startGame(game.startLevel)}
          onTitle={game.returnToTitle}
        />
      )}

      {game.ovenSession && (
        <OvenBakeModal
          recipe={game.ovenSession.recipe}
          exactOrder={game.ovenSession.exactOrder}
          onPull={game.handleOvenPull}
          onServe={game.handleOvenServe}
        />
      )}

      {game.recipeBookOpen && (
        <RecipeBookModal
          level={game.level}
          bakedCounts={game.records.bakedCounts}
          totalBaked={game.records.totalBaked}
          onClose={() => game.setRecipeBookOpen(false)}
        />
      )}
    </div>
  );
}
