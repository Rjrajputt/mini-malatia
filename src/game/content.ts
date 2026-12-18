export type ModeId = "dm" | "team" | "survival" | "koth" | "gun" | "training";
export type MapId = "canopy" | "quarry" | "bunker" | "docks";
export type ClassId = "scout" | "striker" | "vanguard" | "sapper";
export type WeaponId =
  | "magnum"
  | "ripper"
  | "ranger"
  | "scatter"
  | "longshot"
  | "boom"
  | "arc"
  | "torch";
export type PaintId = "amber" | "teal" | "ink" | "sand";
export type DiffId = "easy" | "normal" | "hard";
export type SolidKind = "solid" | "ice" | "wood" | "oneway" | "move";

export type Solid = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: SolidKind;
  hp?: number;
  maxHp?: number;
  baseX?: number;
  amp?: number;
  freq?: number;
  phase?: number;
  px?: number;
  dx?: number;
  dead?: boolean;
};

export type Deco = { k: "tree" | "rock" | "lamp" | "palm" | "crate" | "tower" | "vent"; x: number; y: number; s: number };
export type Spawn = { x: number; y: number };
export type Zone = { x: number; y: number; w: number; h: number };

export type GameMap = {
  id: MapId;
  name: string;
  blurb: string;
  sky: [string, string, string];
  hill: string;
  far: string;
  width: number;
  height: number;
  ground: number;
  solids: Solid[];
  spawns: Spawn[];
  hillZone: Zone;
  deco: Deco[];
};

export type Weapon = {
  id: WeaponId;
  name: string;
  blurb: string;
  dmg: number;
  rpm: number;
  mag: number;
  reload: number;
  speed: number;
  spread: number;
  pellets: number;
  auto: boolean;
  dual: boolean;
  kind: "bullet" | "hitscan" | "rocket" | "orb" | "flame";
  splash: number;
  range: number;
};

export type SoldierClass = {
  id: ClassId;
  name: string;
  blurb: string;
  gadget: string;
  hp: number;
  fuel: number;
  speed: number;
  grenades: number;
  mines: number;
  armor: number;
  scale: number;
};

export type Paint = { id: PaintId; name: string; cost: number; suit: string; suit2: string; visor: string };

export const WORLD_W = 3200;
export const WORLD_H = 1280;
export const GROUND_Y = 1100;

export const MODES: { id: ModeId; name: string; blurb: string }[] = [
  { id: "dm", name: "Deathmatch", blurb: "Free-for-all to 15 kills. Crates, drops, no friends." },
  { id: "team", name: "Team Battle", blurb: "You plus two allies versus a raider squad." },
  { id: "survival", name: "Survival", blurb: "Waves, elites, and a colossus every fifth drop." },
  { id: "koth", name: "King of the Hill", blurb: "Hold the marked zone. Contest it and nobody scores." },
  { id: "gun", name: "Gun Game", blurb: "Every kill upgrades your gun. Finish with the cutter." },
  { id: "training", name: "Training", blurb: "Infinite fuel and ammo. Dummies and a moving drone." },
];

export const CLASSES: SoldierClass[] = [
  {
    id: "scout",
    name: "Scout",
    blurb: "Air dash, fat fuel tank, thin armor.",
    gadget: "Dash along your aim.",
    hp: 82,
    fuel: 130,
    speed: 1.22,
    grenades: 2,
    mines: 1,
    armor: 0,
    scale: 0.88,
  },
  {
    id: "striker",
    name: "Striker",
    blurb: "Balanced trooper with a grapple hook.",
    gadget: "Grapple to terrain.",
    hp: 100,
    fuel: 100,
    speed: 1,
    grenades: 2,
    mines: 1,
    armor: 15,
    scale: 1,
  },
  {
    id: "vanguard",
    name: "Vanguard",
    blurb: "Slow tank. Shield bash stuns up close.",
    gadget: "Shield bash.",
    hp: 145,
    fuel: 78,
    speed: 0.84,
    grenades: 2,
    mines: 1,
    armor: 45,
    scale: 1.16,
  },
  {
    id: "sapper",
    name: "Sapper",
    blurb: "Extra grenades, mines, and a pocket turret.",
    gadget: "Deploy a turret.",
    hp: 96,
    fuel: 92,
    speed: 0.96,
    grenades: 4,
    mines: 3,
    armor: 10,
    scale: 1.02,
  },
];

export const WEAPONS: Weapon[] = [
  { id: "magnum", name: "Magnum", blurb: "Heavy pistol. Headshots hurt.", dmg: 28, rpm: 200, mag: 8, reload: 1.25, speed: 980, spread: 0.02, pellets: 1, auto: false, dual: true, kind: "bullet", splash: 0, range: 1400 },
  { id: "ripper", name: "Ripper", blurb: "Spray SMG. Dual-wield with V.", dmg: 11, rpm: 760, mag: 32, reload: 1.45, speed: 900, spread: 0.085, pellets: 1, auto: true, dual: true, kind: "bullet", splash: 0, range: 900 },
  { id: "ranger", name: "Ranger", blurb: "Steady rifle. The workhorse.", dmg: 17, rpm: 520, mag: 26, reload: 1.55, speed: 1100, spread: 0.03, pellets: 1, auto: true, dual: false, kind: "bullet", splash: 0, range: 1300 },
  { id: "scatter", name: "Scatter", blurb: "Close-range pellet cloud.", dmg: 8, rpm: 85, mag: 6, reload: 1.7, speed: 820, spread: 0.2, pellets: 7, auto: false, dual: false, kind: "bullet", splash: 0, range: 420 },
  { id: "longshot", name: "Longshot", blurb: "Hitscan rifle. One clean shot.", dmg: 86, rpm: 48, mag: 5, reload: 2.05, speed: 0, spread: 0.004, pellets: 1, auto: false, dual: false, kind: "hitscan", splash: 0, range: 1800 },
  { id: "boom", name: "Boom Tube", blurb: "Slow rocket. Splash, including you.", dmg: 72, rpm: 42, mag: 3, reload: 2.35, speed: 460, spread: 0.02, pellets: 1, auto: false, dual: false, kind: "rocket", splash: 96, range: 1200 },
  { id: "arc", name: "Arc Spitter", blurb: "Energy orbs that nudge toward targets.", dmg: 15, rpm: 320, mag: 22, reload: 1.5, speed: 560, spread: 0.04, pellets: 1, auto: true, dual: false, kind: "orb", splash: 28, range: 1000 },
  { id: "torch", name: "Torch", blurb: "Short flame jet. Melts cover.", dmg: 6, rpm: 640, mag: 60, reload: 1.65, speed: 420, spread: 0.14, pellets: 1, auto: true, dual: false, kind: "flame", splash: 0, range: 175 },
];

export const LADDER: WeaponId[] = ["magnum", "ripper", "ranger", "scatter", "longshot", "boom", "arc", "torch"];

export const PAINTS: Paint[] = [
  { id: "amber", name: "Issue Amber", cost: 0, suit: "#e2a43a", suit2: "#a56b16", visor: "#1b1e27" },
  { id: "teal", name: "Fuel Teal", cost: 60, suit: "#1aa89a", suit2: "#0c655d", visor: "#e7fff9" },
  { id: "sand", name: "Quarry Sand", cost: 80, suit: "#e4d2a8", suit2: "#a88858", visor: "#3a2a1a" },
  { id: "ink", name: "Night Ink", cost: 100, suit: "#2c3548", suit2: "#151a24", visor: "#f0a202" },
];

export const DIFFS: { id: DiffId; name: string; blurb: string }[] = [
  { id: "easy", name: "Rookie", blurb: "Loose aim, lighter hits." },
  { id: "normal", name: "Regular", blurb: "They jet, they flank, they loot." },
  { id: "hard", name: "Veteran", blurb: "Tight shots and thicker health." },
];

export const BOT_NAMES = ["REX", "NOLA", "PIKE", "VEX", "JIN", "MOSS", "KITE", "BRAM", "SABLE", "OTTO"];
export const BOT_SUITS = ["#e25b4a", "#d86aa8", "#7d8cff", "#e0a15a", "#6ecf7a", "#c97b4a", "#5ec8e6", "#d35d6e"];

const gunById = Object.fromEntries(WEAPONS.map((w) => [w.id, w])) as Record<WeaponId, Weapon>;
export function weaponById(id: WeaponId): Weapon {
  return gunById[id];
}
export function classById(id: ClassId): SoldierClass {
  return CLASSES.find((c) => c.id === id) ?? CLASSES[1]!;
}
export function paintById(id: PaintId): Paint {
  return PAINTS.find((p) => p.id === id) ?? PAINTS[0]!;
}

function R(
  x: number,
  y: number,
  w: number,
  h: number,
  kind: SolidKind = "solid",
  extra: Partial<Solid> = {},
): Solid {
  const s: Solid = { x, y, w, h, kind, ...extra };
  if (kind === "wood") {
    s.hp = extra.hp ?? 48;
    s.maxHp = s.hp;
  }
  if (kind === "move") {
    s.baseX = x;
    s.px = x;
    s.dx = 0;
    s.amp = extra.amp ?? 140;
    s.freq = extra.freq ?? 0.7;
    s.phase = extra.phase ?? 0;
  }
  return s;
}

function stand(x: number, platTop: number, h = 48): Spawn {
  return { x, y: platTop - h / 2 - 2 };
}

function mapBase(
  id: MapId,
  name: string,
  blurb: string,
  sky: [string, string, string],
  hill: string,
  far: string,
  solids: Solid[],
  spawns: Spawn[],
  hillZone: Zone,
  deco: Deco[],
): GameMap {
  return {
    id,
    name,
    blurb,
    sky,
    hill,
    far,
    width: WORLD_W,
    height: WORLD_H,
    ground: GROUND_Y,
    solids,
    spawns,
    hillZone,
    deco,
  };
}

function canopy(): GameMap {
  const g = GROUND_Y;
  const solids: Solid[] = [
    R(0, g, WORLD_W, WORLD_H - g),
    R(80, 900, 280, 26),
    R(460, 760, 220, 24),
    R(760, 920, 200, 22),
    R(1040, 640, 240, 22),
    R(1360, 820, 320, 22),
    R(1760, 560, 200, 22),
    R(2060, 780, 260, 24),
    R(2420, 620, 220, 22),
    R(2740, 860, 280, 24),
    R(40, 640, 26, 460, "solid"),
    R(3120, 600, 28, 500, "solid"),
    R(1180, 480, 160, 18),
    R(1500, g - 112, 54, 56, "wood"),
    R(1554, g - 112, 54, 56, "wood"),
    R(1500, g - 56, 108, 56, "wood"),
    R(2140, 700, 120, 16, "oneway"),
    R(900, g - 70, 46, 70, "wood"),
  ];
  const spawns = [
    stand(200, 900),
    stand(560, 760),
    stand(1140, 640),
    stand(1520, 820),
    stand(1860, 560),
    stand(2180, 780),
    stand(2520, 620),
    stand(2860, 860),
    stand(1260, 480, 48),
  ];
  return mapBase(
    "canopy",
    "Canopy Outpost",
    "Jungle platforms, a high nest, and smashable crates.",
    ["#16343a", "#3d7a62", "#d7e38a"],
    "#1d4a3b",
    "#245445",
    solids,
    spawns,
    { x: 1460, y: g - 110, w: 300, h: 110 },
    [
      { k: "palm", x: 320, y: g, s: 1.2 },
      { k: "tree", x: 700, y: g, s: 1.4 },
      { k: "tree", x: 1280, y: g, s: 1 },
      { k: "palm", x: 1900, y: g, s: 1.3 },
      { k: "tree", x: 2600, y: g, s: 1.5 },
      { k: "rock", x: 420, y: g, s: 1 },
      { k: "tower", x: 1680, y: g, s: 1 },
      { k: "crate", x: 980, y: 920, s: 1 },
    ],
  );
}

function quarry(): GameMap {
  const g = GROUND_Y;
  const solids: Solid[] = [
    R(0, g, WORLD_W, WORLD_H - g),
    R(0, 980, 420, 120),
    R(360, 820, 240, 26),
    R(680, 680, 200, 24),
    R(980, 860, 280, 24),
    R(1340, 600, 180, 22),
    R(1600, 900, 340, 26),
    R(2020, 700, 220, 22),
    R(2320, 520, 200, 20),
    R(2580, 780, 260, 24),
    R(2920, 960, 280, 140),
    R(1240, g - 90, 70, 90, "wood"),
    R(1880, g - 64, 120, 64, "wood"),
    R(1100, 760, 140, 16, "oneway"),
  ];
  const spawns = [
    stand(180, 980),
    stand(470, 820),
    stand(770, 680),
    stand(1100, 860),
    stand(1420, 600),
    stand(1760, 900),
    stand(2120, 700),
    stand(2420, 520),
    stand(2700, 780),
  ];
  return mapBase(
    "quarry",
    "Dust Quarry",
    "Stepped canyon with a sniper shelf and boxed cover.",
    ["#3a2418", "#c47a45", "#f0d2a4"],
    "#8a4b32",
    "#a8643e",
    solids,
    spawns,
    { x: 1680, y: g - 120, w: 260, h: 120 },
    [
      { k: "rock", x: 240, y: g, s: 1.4 },
      { k: "rock", x: 900, y: g, s: 1.1 },
      { k: "rock", x: 2100, y: g, s: 1.6 },
      { k: "tower", x: 3000, y: g, s: 0.9 },
      { k: "crate", x: 600, y: 820, s: 1 },
    ],
  );
}

function bunker(): GameMap {
  const g = GROUND_Y;
  const solids: Solid[] = [
    R(0, g, 1100, WORLD_H - g, "ice"),
    R(1100, g, 1000, WORLD_H - g, "ice"),
    R(2100, g, WORLD_W - 2100, WORLD_H - g, "ice"),
    R(120, 860, 300, 22, "solid"),
    R(520, 700, 240, 20, "solid"),
    R(860, 900, 220, 20, "ice"),
    R(1180, 620, 260, 20, "solid"),
    R(1540, 820, 300, 20, "ice"),
    R(1960, 600, 220, 20, "solid"),
    R(2280, 780, 260, 22, "solid"),
    R(2640, 560, 200, 18, "solid"),
    R(2860, 860, 240, 22, "ice"),
    R(40, 520, 22, 580, "solid"),
    R(3136, 500, 24, 600, "solid"),
    R(1480, 480, 180, 16, "oneway"),
    R(700, g - 80, 48, 80, "wood"),
    R(2100, g - 80, 48, 80, "wood"),
    R(2148, g - 80, 48, 80, "wood"),
  ];
  const spawns = [
    stand(250, 860),
    stand(630, 700),
    stand(960, 900),
    stand(1300, 620),
    stand(1680, 820),
    stand(2060, 600),
    stand(2400, 780),
    stand(2740, 560),
    stand(2960, 860),
  ];
  return mapBase(
    "bunker",
    "Frost Bunker",
    "Icy floors. Slide, then correct with the jet.",
    ["#101826", "#4e7394", "#d5e4ef"],
    "#24384c",
    "#355066",
    solids,
    spawns,
    { x: 1460, y: g - 130, w: 280, h: 130 },
    [
      { k: "vent", x: 400, y: g, s: 1 },
      { k: "tower", x: 1000, y: g, s: 1.1 },
      { k: "vent", x: 1900, y: g, s: 1 },
      { k: "tower", x: 2500, y: g, s: 0.85 },
      { k: "lamp", x: 1320, y: 620, s: 1 },
    ],
  );
}

function docks(): GameMap {
  const g = GROUND_Y;
  const solids: Solid[] = [
    R(0, g, WORLD_W, WORLD_H - g),
    R(60, 880, 240, 22),
    R(400, 720, 200, 20),
    R(700, 900, 260, 22),
    R(1040, 640, 180, 18),
    R(1280, 860, 220, 20, "move", { amp: 180, freq: 0.55 }),
    R(1680, 560, 200, 18),
    R(1980, 780, 240, 20),
    R(2300, 480, 160, 16),
    R(2520, 700, 220, 20),
    R(2820, 900, 260, 22),
    R(900, g - 100, 40, 100, "solid"),
    R(2200, g - 140, 36, 140, "solid"),
    R(1560, g - 70, 90, 70, "wood"),
    R(480, 820, 110, 14, "oneway"),
    R(40, 480, 22, 620),
  ];
  const spawns = [
    stand(160, 880),
    stand(490, 720),
    stand(820, 900),
    stand(1120, 640),
    stand(1390, 860),
    stand(1770, 560),
    stand(2090, 780),
    stand(2380, 480),
    stand(2620, 700),
    stand(2940, 900),
  ];
  return mapBase(
    "docks",
    "Neon Docks",
    "Night yard with a ferry platform that never sits still.",
    ["#120818", "#3a2158", "#f0a202"],
    "#241433",
    "#3a2150",
    solids,
    spawns,
    { x: 700, y: g - 120, w: 240, h: 120 },
    [
      { k: "lamp", x: 200, y: g, s: 1.2 },
      { k: "lamp", x: 1100, y: g, s: 1.3 },
      { k: "tower", x: 1800, y: g, s: 1.15 },
      { k: "lamp", x: 2700, y: g, s: 1.1 },
      { k: "crate", x: 600, y: 900, s: 1 },
    ],
  );
}

const MAPS: Record<MapId, GameMap> = {
  canopy: canopy(),
  quarry: quarry(),
  bunker: bunker(),
  docks: docks(),
};

export function getMap(id: MapId): GameMap {
  return MAPS[id];
}

export type Save = {
  version: 1;
  coins: number;
  kills: number;
  wins: number;
  bestWave: number;
  unlocked: PaintId[];
  paint: PaintId;
  shake: number;
  sfx: number;
  music: number;
};

const SAVE_KEY = "jetpack-riot-v1";

export const DEFAULT_SAVE: Save = {
  version: 1,
  coins: 0,
  kills: 0,
  wins: 0,
  bestWave: 0,
  unlocked: ["amber"],
  paint: "amber",
  shake: 0.7,
  sfx: 0.8,
  music: 0.28,
};

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, unlocked: ["amber"] };
    const parsed = JSON.parse(raw) as Partial<Save>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      unlocked: Array.isArray(parsed.unlocked) && parsed.unlocked.length ? parsed.unlocked : ["amber"],
    };
  } catch {
    return { ...DEFAULT_SAVE, unlocked: ["amber"] };
  }
}

export function writeSave(save: Save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    /* ignore quota */
  }
}
