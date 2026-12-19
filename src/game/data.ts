export type RGB = [number, number, number];

export const SW = 1280;
export const SH = 780;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp = (x: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, x));

export const lc = (a: RGB, b: RGB, t: number): RGB => [
  Math.max(0, Math.min(255, Math.round(a[0] + (b[0] - a[0]) * t))),
  Math.max(0, Math.min(255, Math.round(a[1] + (b[1] - a[1]) * t))),
  Math.max(0, Math.min(255, Math.round(a[2] + (b[2] - a[2]) * t))),
];

export const rgb = (c: RGB): string => `rgb(${c[0]},${c[1]},${c[2]})`;
export const rgba = (c: RGB, a: number): string =>
  `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1)})`;

export type PourKind = 'powder' | 'granule' | 'liquid' | 'egg' | 'butter' | 'solid';

export interface Ingredient {
  name: string;
  color: RGB;
  short: string;
  unlock: number;
  pourKind: PourKind;
  vesselLabel: string;
}

export interface Recipe {
  name: string;
  unlock: number;
  stars: number;
  time: number;
  ing: string[];
}

export interface LevelConfig {
  duration: number;
  target: number;
  label: string;
}

export const INGREDIENTS: Ingredient[] = [
  { name: 'Flour', color: [246, 238, 224], short: 'flour', unlock: 1, pourKind: 'powder', vesselLabel: 'Sack' },
  { name: 'Sugar', color: [255, 250, 240], short: 'sugar', unlock: 1, pourKind: 'granule', vesselLabel: 'Jar' },
  { name: 'Milk', color: [255, 252, 244], short: 'milk', unlock: 1, pourKind: 'liquid', vesselLabel: 'Pitcher' },
  { name: 'Egg', color: [247, 194, 70], short: 'egg', unlock: 1, pourKind: 'egg', vesselLabel: 'Crack' },
  { name: 'Butter', color: [246, 214, 114], short: 'butter', unlock: 1, pourKind: 'butter', vesselLabel: 'Slice' },
  { name: 'Choco Chips', color: [104, 63, 42], short: 'choco', unlock: 1, pourKind: 'solid', vesselLabel: 'Scoop' },
  { name: 'Cream', color: [255, 246, 228], short: 'cream', unlock: 2, pourKind: 'liquid', vesselLabel: 'Pour' },
  { name: 'Vanilla', color: [179, 122, 68], short: 'vanilla', unlock: 2, pourKind: 'liquid', vesselLabel: 'Drop' },
  { name: 'Strawberry', color: [232, 92, 108], short: 'strawb', unlock: 2, pourKind: 'solid', vesselLabel: 'Toss' },
  { name: 'Cocoa', color: [122, 74, 52], short: 'cocoa', unlock: 3, pourKind: 'powder', vesselLabel: 'Sift' },
  { name: 'Mango', color: [245, 179, 66], short: 'mango', unlock: 3, pourKind: 'solid', vesselLabel: 'Toss' },
  { name: 'Honey', color: [232, 169, 60], short: 'honey', unlock: 3, pourKind: 'liquid', vesselLabel: 'Drizzle' },
  { name: 'Cream Cheese', color: [244, 232, 206], short: 'cheese', unlock: 4, pourKind: 'butter', vesselLabel: 'Dollop' },
  { name: 'Boba Pearls', color: [88, 56, 40], short: 'boba', unlock: 4, pourKind: 'solid', vesselLabel: 'Scoop' },
];

export const IMAP: Record<string, Ingredient> = Object.fromEntries(
  INGREDIENTS.map((i) => [i.short, i]),
);

// All 17 winter bakery recipes — every ingredient unlock <= recipe unlock
export const RECIPES: Recipe[] = [
  { name: 'Shortbread', unlock: 1, stars: 1, time: 30, ing: ['flour', 'butter', 'sugar'] },
  { name: 'Pancake Batter', unlock: 1, stars: 1, time: 30, ing: ['flour', 'milk', 'egg'] },
  { name: 'Choco Cookies', unlock: 1, stars: 2, time: 36, ing: ['flour', 'butter', 'sugar', 'choco'] },
  { name: 'Sugar Cookies', unlock: 1, stars: 2, time: 35, ing: ['flour', 'sugar', 'butter', 'egg'] },
  { name: 'Berry Cupcake', unlock: 2, stars: 2, time: 36, ing: ['flour', 'egg', 'cream', 'strawb'] },
  { name: 'Vanilla Cake', unlock: 2, stars: 2, time: 35, ing: ['flour', 'sugar', 'milk', 'vanilla'] },
  { name: 'Buttercream', unlock: 2, stars: 2, time: 34, ing: ['butter', 'sugar', 'cream', 'vanilla'] },
  { name: 'Berry Crepe', unlock: 2, stars: 2, time: 36, ing: ['flour', 'milk', 'egg', 'strawb'] },
  { name: 'Cocoa Cake', unlock: 3, stars: 2, time: 36, ing: ['flour', 'cocoa', 'milk', 'sugar'] },
  { name: 'Fudge Brownie', unlock: 3, stars: 3, time: 38, ing: ['flour', 'butter', 'cocoa', 'choco'] },
  { name: 'Mango Tart', unlock: 3, stars: 2, time: 36, ing: ['flour', 'butter', 'mango', 'cream'] },
  { name: 'Honey Biscuit', unlock: 3, stars: 2, time: 35, ing: ['flour', 'butter', 'honey', 'egg'] },
  { name: 'Cheesecake', unlock: 4, stars: 3, time: 38, ing: ['cheese', 'sugar', 'egg', 'cream'] },
  { name: 'Boba Muffin', unlock: 4, stars: 2, time: 36, ing: ['flour', 'milk', 'boba', 'sugar'] },
  { name: 'Choco Truffle', unlock: 4, stars: 3, time: 38, ing: ['cocoa', 'butter', 'cream', 'choco'] },
  { name: 'Winter Gateau', unlock: 5, stars: 3, time: 40, ing: ['flour', 'cocoa', 'cream', 'strawb'] },
  { name: 'Royal Custard', unlock: 5, stars: 3, time: 38, ing: ['milk', 'egg', 'honey', 'vanilla'] },
];

export const LEVEL_CONFIG: LevelConfig[] = [
  { duration: 90, target: 90, label: 'Cozy Apprentice' },
  { duration: 100, target: 190, label: 'Pastry Helper' },
  { duration: 105, target: 320, label: 'Hearth Baker' },
  { duration: 110, target: 480, label: 'Snowflake Patissier' },
  { duration: 120, target: 680, label: 'Master Winter Chef' },
];

export const WIN_MSGS = [
  'Warm, golden, and baked to perfection!',
  'The whole snowy village smells delicious!',
  'Every tray came out fluffy and sweet!',
  'Master Baker of the Cozy Cabin!',
  'Even the snowmen lined up for seconds!',
];

export const LOSE_MSGS = [
  'The flour puffed everywhere — try again!',
  'Even the coziest ovens need a second batch!',
  'The kitchen timer beat this round. Warm up again!',
  'Shake off the sugar dust and bake another tray!',
  'Your next batch will be extra golden!',
];

export const WIN_SUBS = [
  'All winter pastries baked fresh from the hearth!',
  'The bakery windows are fogged with happy steam!',
  'Golden crusts, silky batters, and spotless timing!',
  'Winter Bakery Star earned with love!',
];

export const LOSE_SUBS = [
  'Five missed slips — grab your whisk for round two.',
  'The snowy guests are still waiting for warm treats.',
  'Brush off the apron and preheat the oven again!',
  'Every master baker drops an egg once in a while.',
];

export const FONT_STACK =
  '"Fredoka", "Plus Jakarta Sans", system-ui, sans-serif';
