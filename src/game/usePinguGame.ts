import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PinguAudio } from './audio';
import type { PourEvent } from '../components/BakingBowlCanvas';
import type { BakeResult, GarnishKind } from '../components/OvenBakeModal';
import {
  clamp,
  INGREDIENTS,
  LEVEL_CONFIG,
  LOSE_MSGS,
  LOSE_SUBS,
  RECIPES,
  WIN_MSGS,
  WIN_SUBS,
  type Recipe,
} from './data';

export type GamePhase =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'VICTORY'
  | 'GAME_OVER';

export type PinguMood = 'idle' | 'happy' | 'sad' | 'urgent';

export interface ActiveOrder {
  id: number;
  recipe: Recipe;
  total: number;
  remain: number;
  status: 'active' | 'done' | 'failed';
  fadeT: number;
}

export interface FloatPopup {
  id: number;
  text: string;
  tone: 'gold' | 'emerald' | 'coral' | 'sky';
  offsetX: number;
  large?: boolean;
}

export interface Records {
  bestScore: number;
  bestCombo: number;
  totalBaked: number;
  bakedCounts: Record<string, number>;
}

export interface OvenSession {
  orderId: number;
  recipe: Recipe;
  exactOrder: boolean;
}

export const MAX_ORDERS = 4;
export const MAX_FAILS = 5;
export const MAX_BOWL = 6;
const STORAGE_KEY = 'pingu_kitchen_records_v1';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function sameIngredients(a: string[], b: string[]): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  for (let i = 0; i < sa.length; i++) {
    if (sa[i] !== sb[i]) return false;
  }
  return true;
}

function isExactOrder(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function isSubsetPrefix(bowl: string[], req: string[]): boolean {
  const counts: Record<string, number> = {};
  for (const r of req) counts[r] = (counts[r] ?? 0) + 1;
  for (const item of bowl) {
    if (!counts[item]) return false;
    counts[item] -= 1;
  }
  return true;
}

function loadRecords(): Records {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bestScore: 0, bestCombo: 0, totalBaked: 0, bakedCounts: {} };
    const parsed = JSON.parse(raw) as Partial<Records>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
      totalBaked: typeof parsed.totalBaked === 'number' ? parsed.totalBaked : 0,
      bakedCounts:
        parsed.bakedCounts && typeof parsed.bakedCounts === 'object' ? parsed.bakedCounts : {},
    };
  } catch {
    return { bestScore: 0, bestCombo: 0, totalBaked: 0, bakedCounts: {} };
  }
}

function saveRecords(r: Records): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

const HAPPY_LINES = [
  'Golden & warm!',
  'Smells heavenly!',
  'Fresh from the oven!',
  'So cozy & sweet!',
  'Masterful pour!',
];

const SAD_LINES = [
  'Try Undo next time!',
  'Check the slip order!',
  'Oops, flour slipped!',
  'Next batch will shine!',
];

export interface SummaryInfo {
  headline: string;
  subtitle: string;
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
  newBestScore: boolean;
}

export function usePinguGame() {
  const audioRef = useRef<PinguAudio | null>(null);
  if (!audioRef.current) {
    audioRef.current = new PinguAudio();
  }

  const nextIdRef = useRef(1);
  const popupIdRef = useRef(1);
  const pourIdRef = useRef(1);
  const spawnTimerRef = useRef(4.0);
  const moodTimerRef = useRef(0);
  const comboTimerRef = useRef(0);
  const mixTimerRef = useRef<number | null>(null);
  const bakeTimerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [startLevel, setStartLevel] = useState(1);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [levelScoreStart, setLevelScoreStart] = useState(0);
  const [stars, setStars] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestComboRun, setBestComboRun] = useState(0);
  const [fails, setFails] = useState(0);
  const [timeRemain, setTimeRemain] = useState(LEVEL_CONFIG[0].duration);
  const [orders, setOrders] = useState<ActiveOrder[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<number | null>(null);
  const [bowl, setBowl] = useState<string[]>([]);
  const [isMixed, setIsMixed] = useState(false);
  const [isMixing, setIsMixing] = useState(false);
  const [isBaking, setIsBaking] = useState(false);
  const [ovenSession, setOvenSession] = useState<OvenSession | null>(null);
  const [totalBakedRun, setTotalBakedRun] = useState(0);
  const [pourEvent, setPourEvent] = useState<PourEvent | null>(null);
  const [popups, setPopups] = useState<FloatPopup[]>([]);
  const [bowlShake, setBowlShake] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showHints, setShowHints] = useState(true);
  const [recipeBookOpen, setRecipeBookOpen] = useState(false);
  const [pinguMood, setPinguMood] = useState<PinguMood>('idle');
  const [pinguLine, setPinguLine] = useState('Let’s bake something warm!');
  const [records, setRecords] = useState<Records>(() => loadRecords());
  const [summary, setSummary] = useState<SummaryInfo | null>(null);
  const [lastLevelEarned, setLastLevelEarned] = useState(0);

  const stateRef = useRef({
    phase,
    level,
    score,
    levelScoreStart,
    stars,
    combo,
    bestComboRun,
    fails,
    timeRemain,
    orders,
    bowl,
    isMixed,
    isMixing,
    isBaking,
    ovenSession,
    recipeBookOpen,
    records,
  });

  stateRef.current = {
    phase,
    level,
    score,
    levelScoreStart,
    stars,
    combo,
    bestComboRun,
    fails,
    timeRemain,
    orders,
    bowl,
    isMixed,
    isMixing,
    isBaking,
    ovenSession,
    recipeBookOpen,
    records,
  };

  useEffect(() => {
    const audio = audioRef.current!;
    const unsub = audio.onMuteChange(setMuted);
    return () => {
      unsub();
      if (mixTimerRef.current) window.clearTimeout(mixTimerRef.current);
      if (bakeTimerRef.current) window.clearTimeout(bakeTimerRef.current);
      audio.dispose();
    };
  }, []);

  const clearPendingActions = useCallback(() => {
    if (mixTimerRef.current) {
      window.clearTimeout(mixTimerRef.current);
      mixTimerRef.current = null;
    }
    if (bakeTimerRef.current) {
      window.clearTimeout(bakeTimerRef.current);
      bakeTimerRef.current = null;
    }
    setIsMixing(false);
    setIsBaking(false);
    setOvenSession(null);
  }, []);

  const pushPopup = useCallback(
    (text: string, tone: FloatPopup['tone'], large = false) => {
      const id = popupIdRef.current++;
      const offsetX = (Math.random() - 0.5) * 44;
      setPopups((prev) => [...prev.slice(-6), { id, text, tone, offsetX, large }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 980);
    },
    [],
  );

  const setTempMood = useCallback((mood: PinguMood, line: string, dur = 1.7) => {
    setPinguMood(mood);
    setPinguLine(line);
    moodTimerRef.current = dur;
  }, []);

  const persistRecords = useCallback(
    (newScore: number, newCombo: number, bakedRecipeName?: string): boolean => {
      const cur = stateRef.current.records;
      const isNewBest = newScore > cur.bestScore;
      const shouldUpdate = isNewBest || newCombo > cur.bestCombo || Boolean(bakedRecipeName);
      if (shouldUpdate) {
        const bakedCounts = bakedRecipeName
          ? {
              ...cur.bakedCounts,
              [bakedRecipeName]: (cur.bakedCounts[bakedRecipeName] ?? 0) + 1,
            }
          : cur.bakedCounts;
        const updated: Records = {
          bestScore: Math.max(cur.bestScore, newScore),
          bestCombo: Math.max(cur.bestCombo, newCombo),
          totalBaked: bakedRecipeName ? cur.totalBaked + 1 : cur.totalBaked,
          bakedCounts,
        };
        setRecords(updated);
        saveRecords(updated);
        return isNewBest;
      }
      return false;
    },
    [],
  );

  const makeOrder = useCallback((lv: number): ActiveOrder => {
    const speed = 1 + (lv - 1) * 0.14;
    const ul = new Set(INGREDIENTS.filter((i) => i.unlock <= lv).map((i) => i.short));
    const avail = RECIPES.filter(
      (r) => r.unlock <= lv && r.ing.every((short) => ul.has(short)),
    );
    const recipe = pick(avail.length > 0 ? avail : [RECIPES[0]]);
    const total = recipe.time / speed;
    return {
      id: nextIdRef.current++,
      recipe,
      total,
      remain: total,
      status: 'active',
      fadeT: 0.7,
    };
  }, []);

  const finishRun = useCallback(
    (won: boolean, finalScore: number, finalStars: number, finalCombo: number) => {
      clearPendingActions();
      const newBestScore = persistRecords(finalScore, finalCombo);
      const gradeIdx = Math.min(5, Math.floor(finalStars / 4));
      const grades: SummaryInfo['grade'][] = ['F', 'D', 'C', 'B', 'A', 'S'];
      setSummary({
        headline: pick(won ? WIN_MSGS : LOSE_MSGS),
        subtitle: pick(won ? WIN_SUBS : LOSE_SUBS),
        grade: grades[gradeIdx],
        newBestScore,
      });
      setPhase(won ? 'VICTORY' : 'GAME_OVER');
      setPinguMood(won ? 'happy' : 'sad');
      setPinguLine(won ? 'Best bakery ever!' : 'Let’s bake again!');
    },
    [clearPendingActions, persistRecords],
  );

  const startGame = useCallback(
    (chosenLevel?: number) => {
      clearPendingActions();
      const audio = audioRef.current!;
      audio.unlock();
      audio.play('click');
      const lv = chosenLevel ?? startLevel;
      const o1 = makeOrder(lv);
      const o2 = makeOrder(lv);
      setLevel(lv);
      setScore(0);
      setLevelScoreStart(0);
      setStars(0);
      setCombo(0);
      setBestComboRun(0);
      setTotalBakedRun(0);
      setFails(0);
      setTimeRemain(LEVEL_CONFIG[lv - 1].duration);
      setOrders([o1, o2]);
      setActiveOrderId(o1.id);
      setBowl([]);
      setIsMixed(false);
      setOvenSession(null);
      setPourEvent(null);
      setPopups([]);
      setSummary(null);
      setRecipeBookOpen(false);
      setPhase('PLAYING');
      spawnTimerRef.current = 5.5;
      comboTimerRef.current = 0;
      setTempMood('happy', `Level ${lv} — time to pour!`, 2.0);
    },
    [clearPendingActions, makeOrder, setTempMood, startLevel],
  );

  const goToNextLevel = useCallback(() => {
    clearPendingActions();
    const audio = audioRef.current!;
    audio.unlock();
    audio.play('click');
    const nextLv = Math.min(5, stateRef.current.level + 1);
    const o1 = makeOrder(nextLv);
    const o2 = makeOrder(nextLv);
    setLevel(nextLv);
    setLevelScoreStart(stateRef.current.score);
    setTimeRemain(LEVEL_CONFIG[nextLv - 1].duration);
    setFails(0);
    setOrders([o1, o2]);
    setActiveOrderId(o1.id);
    setBowl([]);
    setIsMixed(false);
    setPourEvent(null);
    setPopups([]);
    setPhase('PLAYING');
    spawnTimerRef.current = 4.6;
    setTempMood('happy', `Level ${nextLv} unlocked!`, 2.0);
  }, [clearPendingActions, makeOrder, setTempMood]);

  // Pour an ingredient directly into the ceramic mixing bowl
  const addIngredient = useCallback(
    (short: string) => {
      const st = stateRef.current;
      if (st.phase !== 'PLAYING' || st.recipeBookOpen || st.isBaking || st.isMixing || st.ovenSession) return;
      const ing = INGREDIENTS.find((i) => i.short === short);
      if (!ing || ing.unlock > st.level) return;
      if (st.bowl.length >= MAX_BOWL) return;

      const audio = audioRef.current!;
      audio.unlock();
      if (ing.pourKind === 'powder' || ing.pourKind === 'granule') audio.play('pour_powder');
      else if (ing.pourKind === 'liquid') audio.play('pour_liquid');
      else if (ing.pourKind === 'egg') audio.play('egg_crack');
      else audio.play('drop_solid');

      setIsMixed(false);
      setPourEvent({ id: pourIdRef.current++, short, kind: ing.pourKind });
      setBowl((prev) => (prev.length < MAX_BOWL ? [...prev, short] : prev));
      setTempMood(
        'idle',
        ing.pourKind === 'egg'
          ? 'Nice crack!'
          : ing.pourKind === 'powder'
            ? 'Softly sifted!'
            : ing.pourKind === 'liquid'
              ? 'Smooth pour!'
              : `Added ${ing.name}!`,
        1.1,
      );
    },
    [setTempMood],
  );

  const undoIngredient = useCallback(() => {
    const st = stateRef.current;
    if (st.phase !== 'PLAYING' || st.recipeBookOpen || st.isBaking || st.isMixing || st.ovenSession || st.bowl.length === 0) return;
    audioRef.current?.unlock();
    audioRef.current?.play('click');
    setIsMixed(false);
    setBowl((prev) => prev.slice(0, -1));
  }, []);

  const clearBowl = useCallback(() => {
    const st = stateRef.current;
    if (st.phase !== 'PLAYING' || st.recipeBookOpen || st.isBaking || st.isMixing || st.ovenSession || st.bowl.length === 0) return;
    audioRef.current?.unlock();
    audioRef.current?.play('click');
    setIsMixed(false);
    setBowl([]);
  }, []);

  // Whisk / Mix the bowl smoothly
  const mixBowl = useCallback(
    (thenOpenOvenForId?: number) => {
      const st = stateRef.current;
      if (st.phase !== 'PLAYING' || st.recipeBookOpen || st.isBaking || st.isMixing || st.ovenSession || st.bowl.length === 0) return;
      if (st.isMixed && !thenOpenOvenForId) return;
      const audio = audioRef.current!;
      audio.unlock();
      audio.play('whisk');
      setIsMixing(true);
      setTempMood('happy', 'Whisking silky smooth!', 1.2);
      mixTimerRef.current = window.setTimeout(() => {
        mixTimerRef.current = null;
        const cur = stateRef.current;
        setIsMixing(false);
        setIsMixed(true);
        pushPopup('Mixed!', 'sky', false);
        if (thenOpenOvenForId !== undefined) {
          const order = cur.orders.find((o) => o.id === thenOpenOvenForId && o.status === 'active');
          if (order) {
            audio.play('oven_open');
            setIsBaking(true);
            setOvenSession({
              orderId: order.id,
              recipe: order.recipe,
              exactOrder: isExactOrder(cur.bowl, order.recipe.ing),
            });
            setTempMood('happy', 'Pull in the Golden Zone!', 2.0);
            return;
          }
        }
        setTempMood('happy', 'Ready to bake!', 1.5);
      }, thenOpenOvenForId !== undefined ? 520 : 720);
    },
    [pushPopup, setTempMood],
  );

  // Open the Cozy Brick Oven for any matching active ticket (auto-whisking first if needed!)
  const serveBowl = useCallback(
    (preferredOrderId?: number) => {
      const st = stateRef.current;
      if (st.phase !== 'PLAYING' || st.recipeBookOpen || st.isBaking || st.isMixing || st.ovenSession || st.bowl.length === 0) return;

      const audio = audioRef.current!;
      audio.unlock();

      const matched =
        (preferredOrderId !== undefined
          ? st.orders.find(
              (o) => o.id === preferredOrderId && o.status === 'active' && sameIngredients(st.bowl, o.recipe.ing),
            )
          : undefined) ??
        st.orders.find((o) => o.status === 'active' && sameIngredients(st.bowl, o.recipe.ing));

      if (!matched) {
        audio.play('wrong');
        setCombo(0);
        comboTimerRef.current = 0;
        setBowlShake(true);
        window.setTimeout(() => setBowlShake(false), 360);
        pushPopup('Check the recipe!', 'coral', false);
        setTempMood('sad', pick(SAD_LINES), 1.7);
        return;
      }

      if (!st.isMixed) {
        mixBowl(matched.id);
        return;
      }

      audio.play('oven_open');
      setIsBaking(true);
      setOvenSession({
        orderId: matched.id,
        recipe: matched.recipe,
        exactOrder: isExactOrder(st.bowl, matched.recipe.ing),
      });
      setTempMood('happy', 'Pull in the Golden Zone!', 2.0);
    },
    [mixBowl, pushPopup, setTempMood],
  );

  const handleOvenPull = useCallback((result: BakeResult) => {
    const audio = audioRef.current!;
    if (result === 'golden') audio.play('sparkle');
    else audio.play('oven_ding');
  }, []);

  const handleOvenServe = useCallback(
    (result: BakeResult, garnish: GarnishKind) => {
      const cur = stateRef.current;
      const session = cur.ovenSession;
      if (!session) return;

      const audio = audioRef.current!;
      audio.unlock();

      const liveOrder = cur.orders.find((o) => o.id === session.orderId);
      const recipe = liveOrder?.recipe ?? session.recipe;
      const speedRatio = liveOrder ? clamp(liveOrder.remain / liveOrder.total, 0, 1) : 0.7;
      const nextCombo = cur.combo + 1;

      let pts = Math.floor(recipe.stars * 20 * (0.65 + speedRatio));
      if (result === 'golden') pts = Math.floor(pts * 1.5);
      else if (result === 'soft') pts = Math.floor(pts * 1.1);
      if (session.exactOrder) pts = Math.floor(pts * 1.15);
      if (nextCombo >= 2) pts = Math.floor(pts * (1 + nextCombo * 0.2));
      if (garnish !== 'none') pts += 10;

      const newScore = cur.score + pts;
      const newStars = cur.stars + recipe.stars;
      const newBestCombo = Math.max(cur.bestComboRun, nextCombo);

      // Warm Cocoa Rush every 3x streak! Adds +6s to open tickets & +5s to level clock
      const cocoaRush = nextCombo >= 3 && nextCombo % 3 === 0;

      setOvenSession(null);
      setIsBaking(false);
      setIsMixed(false);
      setScore(newScore);
      setStars(newStars);
      setCombo(nextCombo);
      setBestComboRun(newBestCombo);
      setTotalBakedRun((n) => n + 1);
      comboTimerRef.current = 7.0;
      setBowl([]);

      if (cocoaRush) {
        setTimeRemain((t) => Math.min(LEVEL_CONFIG[cur.level - 1].duration + 15, t + 5));
      }

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === session.orderId) return { ...o, status: 'done', fadeT: 0.7 };
          if (cocoaRush && o.status === 'active') {
            return { ...o, remain: Math.min(o.total, o.remain + 6) };
          }
          return o;
        }),
      );
      persistRecords(newScore, newBestCombo, recipe.name);

      pushPopup(`+${pts}`, 'gold', true);
      if (result === 'golden') {
        pushPopup('Golden Bake!', 'emerald', false);
      }
      if (cocoaRush) {
        audio.play('cocoa_rush');
        pushPopup('Cocoa Rush! +5s', 'sky', true);
        setTempMood('happy', 'Warm Cocoa Rush! +5s!', 2.2);
      } else if (nextCombo > 1) {
        pushPopup(`${nextCombo}x Streak!`, 'emerald', true);
        audio.play('combo');
        setTempMood('happy', `${nextCombo}x golden streak!`, 1.8);
      } else {
        audio.play(garnish !== 'none' ? 'sparkle' : 'oven_ding');
        setTempMood('happy', pick(HAPPY_LINES), 1.6);
      }

      const target = LEVEL_CONFIG[cur.level - 1].target;
      const levelEarned = newScore - cur.levelScoreStart;
      if (levelEarned >= target) {
        if (cur.level < 5) {
          audio.play('lvl');
          setLastLevelEarned(levelEarned);
          setPhase('LEVEL_COMPLETE');
          setPinguMood('happy');
          setPinguLine(`Level ${cur.level} complete!`);
        } else {
          audio.play('lvl');
          finishRun(true, newScore, newStars, newBestCombo);
        }
      }
    },
    [finishRun, persistRecords, pushPopup, setTempMood],
  );

  const togglePause = useCallback(() => {
    setPhase((prev) => {
      if (prev === 'PLAYING') {
        audioRef.current?.play('click');
        return 'PAUSED';
      }
      if (prev === 'PAUSED') {
        audioRef.current?.play('click');
        return 'PLAYING';
      }
      return prev;
    });
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current!;
    audio.unlock();
    audio.toggleMute();
  }, []);

  const returnToTitle = useCallback(() => {
    clearPendingActions();
    audioRef.current?.play('click');
    setRecipeBookOpen(false);
    setPhase('TITLE');
    setPinguMood('idle');
    setPinguLine('Let’s bake something warm!');
  }, [clearPendingActions]);

  // Main animation frame loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      const st = stateRef.current;
      if (st.phase === 'PLAYING' && !st.recipeBookOpen) {
        // Freeze countdown gently while actively baking the final dish
        const nextTime = st.isBaking ? st.timeRemain : Math.max(0, st.timeRemain - dt);
        setTimeRemain(nextTime);

        if (nextTime <= 0 && !st.isBaking) {
          const target = LEVEL_CONFIG[st.level - 1].target;
          const levelEarned = st.score - st.levelScoreStart;
          if (levelEarned < target) {
            finishRun(false, st.score, st.stars, st.bestComboRun);
          } else if (st.level < 5) {
            audioRef.current?.play('lvl');
            setLastLevelEarned(levelEarned);
            setPhase('LEVEL_COMPLETE');
            setPinguMood('happy');
            setPinguLine(`Level ${st.level} complete!`);
          } else {
            finishRun(true, st.score, st.stars, st.bestComboRun);
          }
        } else {
          let newlyExpired = 0;
          const updatedOrders = st.orders
            .map((o) => {
              if (o.status === 'done') return { ...o, fadeT: o.fadeT - dt };
              if (o.status === 'active') {
                const remain = st.isBaking ? o.remain : Math.max(0, o.remain - dt);
                if (remain <= 0) {
                  newlyExpired += 1;
                  return { ...o, remain: 0, status: 'failed' as const, fadeT: 0.4 };
                }
                return { ...o, remain };
              }
              return { ...o, fadeT: o.fadeT - dt };
            })
            .filter((o) => o.status === 'active' || o.fadeT > 0);

          if (newlyExpired > 0) {
            audioRef.current?.play('expire');
            const totalFails = st.fails + newlyExpired;
            setFails(totalFails);
            setCombo(0);
            comboTimerRef.current = 0;
            pushPopup('Slip expired!', 'coral', false);
            setTempMood('sad', 'Order cooled off!', 1.6);
            if (totalFails >= MAX_FAILS) {
              setOrders(updatedOrders);
              finishRun(false, st.score, st.stars, st.bestComboRun);
              rafId = requestAnimationFrame(tick);
              return;
            }
          }

          const activeCount = updatedOrders.filter((o) => o.status === 'active').length;
          spawnTimerRef.current -= dt;
          if (activeCount === 0 && updatedOrders.length < MAX_ORDERS) {
            updatedOrders.push(makeOrder(st.level));
            spawnTimerRef.current = Math.max(5.0, 7.6 - st.level * 0.45);
          } else if (spawnTimerRef.current <= 0 && activeCount < MAX_ORDERS) {
            updatedOrders.push(makeOrder(st.level));
            const speed = 1 + (st.level - 1) * 0.14;
            spawnTimerRef.current = (6.0 + Math.random() * 4.5) / speed;
          }

          setOrders(updatedOrders);

          if (comboTimerRef.current > 0) {
            comboTimerRef.current -= dt;
            if (comboTimerRef.current <= 0) setCombo(0);
          }

          if (moodTimerRef.current > 0) {
            moodTimerRef.current -= dt;
            if (moodTimerRef.current <= 0) {
              const hasUrgent = updatedOrders.some(
                (o) => o.status === 'active' && o.remain / o.total < 0.25,
              );
              if (hasUrgent) {
                setPinguMood('urgent');
                setPinguLine('Warm up fast!');
              } else {
                setPinguMood('idle');
                setPinguLine(st.isMixed ? 'Pop it in the oven!' : st.bowl.length > 0 ? 'Keep pouring!' : 'Pick a recipe slip!');
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishRun, makeOrder, pushPopup, setTempMood]);

  const openOrders = useMemo(() => orders.filter((o) => o.status === 'active'), [orders]);

  useEffect(() => {
    if (openOrders.length === 0) {
      if (activeOrderId !== null) setActiveOrderId(null);
      return;
    }
    if (!openOrders.some((o) => o.id === activeOrderId)) {
      setActiveOrderId(openOrders[0].id);
    }
  }, [activeOrderId, openOrders]);

  const activeOrder = useMemo(
    () => openOrders.find((o) => o.id === activeOrderId) ?? openOrders[0] ?? null,
    [activeOrderId, openOrders],
  );

  const readyOrderId = useMemo(() => {
    if (bowl.length === 0) return null;
    const m = openOrders.find((o) => sameIngredients(bowl, o.recipe.ing));
    return m?.id ?? null;
  }, [bowl, openOrders]);

  const hintShort = useMemo(() => {
    if (!showHints || phase !== 'PLAYING' || !activeOrder || isMixed || isBaking || ovenSession) return null;
    const req = activeOrder.recipe.ing;
    if (bowl.length >= req.length || !isSubsetPrefix(bowl, req)) return null;
    // Prefer next missing ingredient in the recipe's listed order
    const remaining = [...req];
    for (const item of bowl) {
      const idx = remaining.indexOf(item);
      if (idx >= 0) remaining.splice(idx, 1);
    }
    return remaining[0] ?? null;
  }, [activeOrder, bowl, isBaking, isMixed, ovenSession, phase, showHints]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === 'm') {
        toggleMute();
        return;
      }
      if (key === 'escape' || key === 'p') {
        if (ovenSession) return;
        if (recipeBookOpen) {
          setRecipeBookOpen(false);
          return;
        }
        if (phase === 'PLAYING' || phase === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }
      if (key === 'r' && !ovenSession && (phase === 'PLAYING' || phase === 'PAUSED' || phase === 'VICTORY' || phase === 'GAME_OVER')) {
        startGame(phase === 'PLAYING' || phase === 'PAUSED' ? level : startLevel);
        return;
      }
      if (key === 'backspace' || key === 'z') {
        if (phase === 'PLAYING' && !recipeBookOpen && !ovenSession) {
          e.preventDefault();
          undoIngredient();
        }
        return;
      }
      if (key === 'c' && phase === 'PLAYING' && !recipeBookOpen && !ovenSession) {
        clearBowl();
        return;
      }
      if (key === 'x' && phase === 'PLAYING' && !recipeBookOpen && !ovenSession) {
        mixBowl();
        return;
      }
      if (key === 'enter' || key === ' ') {
        if (ovenSession) return;
        if (phase === 'TITLE') {
          e.preventDefault();
          startGame(startLevel);
        } else if (phase === 'LEVEL_COMPLETE') {
          e.preventDefault();
          goToNextLevel();
        } else if (phase === 'VICTORY' || phase === 'GAME_OVER') {
          e.preventDefault();
          startGame(startLevel);
        } else if (phase === 'PLAYING' && !recipeBookOpen && bowl.length > 0) {
          e.preventDefault();
          serveBowl();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    bowl.length,
    clearBowl,
    goToNextLevel,
    level,
    mixBowl,
    ovenSession,
    phase,
    recipeBookOpen,
    serveBowl,
    startGame,
    startLevel,
    toggleMute,
    togglePause,
    undoIngredient,
  ]);

  return {
    phase,
    startLevel,
    setStartLevel,
    level,
    score,
    levelScore: Math.max(0, score - levelScoreStart),
    levelTarget: LEVEL_CONFIG[level - 1].target,
    levelDuration: LEVEL_CONFIG[level - 1].duration,
    levelLabel: LEVEL_CONFIG[level - 1].label,
    stars,
    totalBakedRun,
    combo,
    bestComboRun,
    fails,
    timeRemain,
    orders,
    openOrders,
    activeOrder,
    activeOrderId,
    setActiveOrderId,
    readyOrderId,
    bowl,
    isMixed,
    isMixing,
    isBaking,
    ovenSession,
    pourEvent,
    bowlShake,
    popups,
    hintShort,
    showHints,
    setShowHints,
    muted,
    toggleMute,
    recipeBookOpen,
    setRecipeBookOpen,
    pinguMood,
    pinguLine,
    records,
    summary,
    lastLevelEarned,
    startGame,
    goToNextLevel,
    addIngredient,
    undoIngredient,
    clearBowl,
    mixBowl,
    serveBowl,
    handleOvenPull,
    handleOvenServe,
    togglePause,
    returnToTitle,
  };
}
