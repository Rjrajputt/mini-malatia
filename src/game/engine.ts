import { audio } from "@/game/audio";
import {
  BOT_NAMES,
  BOT_SUITS,
  LADDER,
  classById,
  getMap,
  paintById,
  weaponById,
  type ClassId,
  type DiffId,
  type GameMap,
  type MapId,
  type ModeId,
  type PaintId,
  type Solid,
  type Weapon,
  type WeaponId,
} from "@/game/content";

export type Bus = {
  left: boolean;
  right: boolean;
  jet: boolean;
  down: boolean;
  fire: boolean;
  stickX: number;
  stickY: number;
  aimX: number;
  aimY: number;
  aimOn: boolean;
  mouseX: number;
  mouseY: number;
  mouseOn: boolean;
  mouseDown: boolean;
  grenade: boolean;
  mine: boolean;
  melee: boolean;
  gadget: boolean;
  reload: boolean;
  dual: boolean;
  pickup: boolean;
  pause: boolean;
  forced: Set<string> | null;
  pointerAimed: boolean;
  settings: { shake: number; sfx: number; music: number };
};

export function createBus(): Bus {
  return {
    left: false,
    right: false,
    jet: false,
    down: false,
    fire: false,
    stickX: 0,
    stickY: 0,
    aimX: 0,
    aimY: 0,
    aimOn: false,
    mouseX: 0,
    mouseY: 0,
    mouseOn: false,
    mouseDown: false,
    grenade: false,
    mine: false,
    melee: false,
    gadget: false,
    reload: false,
    dual: false,
    pickup: false,
    pause: false,
    forced: null,
    pointerAimed: false,
    settings: { shake: 0.7, sfx: 0.8, music: 0.28 },
  };
}

export type MatchConfig = {
  mode: ModeId;
  map: MapId;
  classId: ClassId;
  weapon: WeaponId;
  bots: number;
  diff: DiffId;
  paint: PaintId;
};

export type Phase = "menu" | "play" | "pause" | "results";

export type Snapshot = {
  phase: Phase;
  result: null | {
    nonce: number;
    title: string;
    win: boolean;
    lines: string[];
    coins: number;
    kills: number;
    wave: number;
  };
};

type Buffs = { dmg: number; speed: number; fuelInf: number; cloak: number };

type Actor = {
  id: number;
  name: string;
  bot: boolean;
  dummy: boolean;
  drone: boolean;
  boss: boolean;
  ai: boolean;
  team: number;
  classId: ClassId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  hp: number;
  hpMax: number;
  armor: number;
  armorMax: number;
  fuel: number;
  fuelMax: number;
  speedMul: number;
  alive: boolean;
  respawn: number;
  invuln: number;
  onGround: boolean;
  onIce: boolean;
  groundId: number;
  aim: number;
  aimX: number;
  aimY: number;
  weapon: WeaponId;
  mag: number;
  reload: number;
  fireCd: number;
  semi: boolean;
  grenades: number;
  mines: number;
  grenadeMax: number;
  mineMax: number;
  kills: number;
  deaths: number;
  gunStep: number;
  suit: string;
  suit2: string;
  visor: string;
  buffs: Buffs;
  flash: number;
  stun: number;
  dashT: number;
  grapple: { x: number; y: number; life: number } | null;
  gadgetCd: number;
  jetting: boolean;
  dual: boolean;
  think: number;
  meleeCd: number;
  hill: number;
  shots: number;
  hits: number;
  walk: number;
  squash: number;
  drop: number;
  multi: number;
  multiT: number;
  streak: number;
  flameTick: number;
  wishL: boolean;
  wishR: boolean;
  wishJet: boolean;
  wishDown: boolean;
  wishFire: boolean;
  wishNade: boolean;
  wishMine: boolean;
  wishMelee: boolean;
  wishGadget: boolean;
  homeX: number;
  homeY: number;
};

type Proj = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  dmg: number;
  owner: number;
  team: number;
  kind: "bullet" | "rocket" | "orb" | "flame" | "nade" | "mine";
  r: number;
  splash: number;
  grav: number;
  live: boolean;
  weapon: WeaponId;
  fuse: number;
  armed: boolean;
  armT: number;
  ang: number;
};

type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; grav: number };
type Floater = { x: number; y: number; text: string; life: number; color: string };
type Beam = { x0: number; y0: number; x1: number; y1: number; life: number; color: string };
type Decal = { x: number; y: number; life: number; ang: number };
type Turret = { x: number; y: number; hp: number; life: number; team: number; owner: number; cd: number; aim: number };
type Drop = { x: number; y: number; vy: number; kind: "weapon" | "crate"; weapon: WeaponId; life: number; landed: boolean };
type Feed = { text: string; life: number };

type Wish = {
  left: boolean;
  right: boolean;
  jet: boolean;
  down: boolean;
  fire: boolean;
  nade: boolean;
  mine: boolean;
  melee: boolean;
  gadget: boolean;
  reload: boolean;
  dual: boolean;
  pickup: boolean;
};

const emptyBuff = (): Buffs => ({ dmg: 0, speed: 0, fuelInf: 0, cloak: 0 });

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function hypot(x: number, y: number) {
  return Math.hypot(x, y);
}

function segBox(x: number, y: number, dx: number, dy: number, box: { x: number; y: number; w: number; h: number }) {
  let tmin = 0;
  let tmax = 1;
  const o = [x, y];
  const d = [dx, dy];
  const b0 = [box.x, box.y];
  const b1 = [box.x + box.w, box.y + box.h];
  for (let i = 0; i < 2; i++) {
    if (Math.abs(d[i]!) < 1e-8) {
      if (o[i]! < b0[i]! || o[i]! > b1[i]!) return null;
    } else {
      let t1 = (b0[i]! - o[i]!) / d[i]!;
      let t2 = (b1[i]! - o[i]!) / d[i]!;
      if (t1 > t2) {
        const s = t1;
        t1 = t2;
        t2 = s;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  return tmin;
}

function overlaps(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getX: () => number;
      setKeys: (codes: string[]) => void;
      setSteer: (v: number) => void;
    };
  }
}

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bus: Bus;
  private hooks: { onSnapshot: (s: Snapshot) => void };
  private raf = 0;
  private dead = false;
  private last = 0;
  private cssW = 800;
  private cssH = 450;
  private dpr = 1;
  private phase: Phase = "menu";
  private map: GameMap;
  private solids: Solid[] = [];
  private cam = { x: 0, y: 0 };
  private time = 0;
  private timeLeft = -1;
  private trauma = 0;
  private hitStop = 0;
  private pain = 0;
  private attract = 0;
  private actors: Actor[] = [];
  private projs: Proj[] = [];
  private parts: Part[] = [];
  private texts: Floater[] = [];
  private beams: Beam[] = [];
  private decals: Decal[] = [];
  private turrets: Turret[] = [];
  private drops: Drop[] = [];
  private feed: Feed[] = [];
  private banner: { text: string; sub: string; life: number } | null = null;
  private nextId = 1;
  private nonce = 1;
  private cfg: MatchConfig | null = null;
  private player!: Actor;
  private rules = {
    teams: false,
    respawn: true,
    crates: true,
    pickups: true,
    infiniteAmmo: false,
    infiniteFuel: false,
    selfDamage: true,
    koth: false,
    gun: false,
    survival: false,
    training: false,
    killLimit: 15,
  };
  private wave = 0;
  private spawnHold = 0;
  private crateT = 10;
  private hintT = 6;
  private reduced = false;
  private held = new Set<string>();
  private pressed = new Set<string>();
  private onKeyDown: (e: KeyboardEvent) => void;
  private onKeyUp: (e: KeyboardEvent) => void;
  private onBlur: () => void;
  private onVis: () => void;
  private onPtr: (e: PointerEvent) => void;
  private onPtrUp: (e: PointerEvent) => void;
  private onContext: (e: Event) => void;

  constructor(canvas: HTMLCanvasElement, bus: Bus, hooks: { onSnapshot: (s: Snapshot) => void }) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unsupported");
    this.ctx = ctx;
    this.bus = bus;
    this.hooks = hooks;
    this.map = getMap("canopy");
    this.reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    this.onKeyDown = (e) => {
      this.held.add(e.code);
      if (!e.repeat) this.pressed.add(e.code);
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      if (e.code === "Escape" && (this.phase === "play" || this.phase === "pause")) this.togglePause();
    };
    this.onKeyUp = (e) => this.held.delete(e.code);
    this.onBlur = () => {
      this.held.clear();
      this.bus.mouseDown = false;
    };
    this.onVis = () => {
      if (document.visibilityState === "visible") audio.resume();
    };
    this.onPtr = (e) => {
      if (e.pointerType === "touch") return;
      const r = this.canvas.getBoundingClientRect();
      this.bus.mouseX = e.clientX - r.left;
      this.bus.mouseY = e.clientY - r.top;
      this.bus.mouseOn = true;
      this.bus.pointerAimed = true;
      if (e.type === "pointerdown") {
        this.bus.mouseDown = true;
        if (this.phase === "play") audio.unlock();
      }
    };
    this.onPtrUp = (e) => {
      if (e.pointerType === "touch") return;
      this.bus.mouseDown = false;
    };
    this.onContext = (e) => e.preventDefault();
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("visibilitychange", this.onVis);
    canvas.addEventListener("pointerdown", this.onPtr);
    canvas.addEventListener("pointermove", this.onPtr);
    canvas.addEventListener("pointerup", this.onPtrUp);
    canvas.addEventListener("pointercancel", this.onPtrUp);
    canvas.addEventListener("contextmenu", this.onContext);
    window.__controlsTest = {
      getYaw: () => -(this.player?.x ?? 0) * 0.01,
      getSpeed: () => (this.player && this.phase === "play" ? hypot(this.player.vx, this.player.vy) : 0),
      getX: () => this.player?.x ?? 0,
      setKeys: (codes) => {
        this.bus.forced = new Set(codes);
      },
      setSteer: (v) => {
        if (v > 0.2) this.bus.forced = new Set(["KeyA", "KeyW"]);
        else if (v < -0.2) this.bus.forced = new Set(["KeyD", "KeyW"]);
        else this.bus.forced = new Set(["KeyW"]);
      },
    };
    this.resize();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    document.removeEventListener("visibilitychange", this.onVis);
    this.canvas.removeEventListener("pointerdown", this.onPtr);
    this.canvas.removeEventListener("pointermove", this.onPtr);
    this.canvas.removeEventListener("pointerup", this.onPtrUp);
    this.canvas.removeEventListener("pointercancel", this.onPtrUp);
    this.canvas.removeEventListener("contextmenu", this.onContext);
    if (window.__controlsTest) delete window.__controlsTest;
    audio.jet(false);
  }

  preview(id: MapId) {
    if (this.phase === "play" || this.phase === "pause") return;
    this.map = getMap(id);
  }

  begin(cfg: MatchConfig) {
    audio.unlock();
    this.cfg = cfg;
    this.map = getMap(cfg.map);
    this.solids = this.map.solids.map((s) => ({ ...s, px: s.x, dx: 0 }));
    this.actors = [];
    this.projs = [];
    this.parts = [];
    this.texts = [];
    this.beams = [];
    this.decals = [];
    this.turrets = [];
    this.drops = [];
    this.feed = [];
    this.banner = null;
    this.time = 0;
    this.trauma = 0;
    this.hitStop = 0;
    this.pain = 0;
    this.wave = 0;
    this.hintT = 7;
    this.crateT = 8;
    this.bus.pointerAimed = false;
    this.bus.forced = null;
    const teams = cfg.mode === "team";
    const survival = cfg.mode === "survival";
    const training = cfg.mode === "training";
    const gun = cfg.mode === "gun";
    this.rules = {
      teams,
      respawn: !survival && !training,
      crates: !training,
      pickups: !gun && !training,
      infiniteAmmo: training,
      infiniteFuel: training,
      selfDamage: !training,
      koth: cfg.mode === "koth",
      gun,
      survival,
      training,
      killLimit: cfg.mode === "team" ? 20 : 15,
    };
    this.timeLeft = survival || training ? -1 : cfg.mode === "gun" ? 240 : 180;
    this.spawnHold = survival ? 1.6 : 0;
    const paint = paintById(cfg.paint);
    const spawn = this.map.spawns[Math.floor(this.map.spawns.length / 2)] ?? this.map.spawns[0]!;
    this.player = this.makeActor({
      name: "YOU",
      bot: false,
      team: 0,
      classId: cfg.classId,
      weapon: gun ? "magnum" : cfg.weapon,
      suit: paint.suit,
      suit2: paint.suit2,
      visor: paint.visor,
      spawn,
    });
    this.actors.push(this.player);
    if (training) {
      const spots = [0, 2, 5].map((i) => this.map.spawns[i % this.map.spawns.length]!);
      spots.forEach((s, i) => {
        const d = this.makeActor({
          name: `DUMMY ${i + 1}`,
          bot: true,
          team: 1,
          classId: "striker",
          weapon: "magnum",
          suit: "#8b93a7",
          suit2: "#545c70",
          visor: "#222",
          spawn: s,
        });
        d.dummy = true;
        d.ai = false;
        d.homeX = d.x;
        d.homeY = d.y;
        d.hpMax = 80;
        d.hp = 80;
        this.actors.push(d);
      });
      const drone = this.makeActor({
        name: "DRONE",
        bot: true,
        team: 1,
        classId: "scout",
        weapon: "magnum",
        suit: "#f0a202",
        suit2: "#a56b16",
        visor: "#1b1e27",
        spawn: this.map.spawns[1] ?? spawn,
      });
      drone.drone = true;
      drone.ai = false;
      drone.homeX = this.map.width * 0.5;
      drone.homeY = 520;
      drone.w = 26;
      drone.h = 18;
      drone.hpMax = 40;
      drone.hp = 40;
      this.actors.push(drone);
    } else if (!survival) {
      if (teams) {
        for (let i = 0; i < 2; i++) this.actors.push(this.makeBot(0, i, true));
        for (let i = 0; i < 3; i++) this.actors.push(this.makeBot(1, i + 2, false));
      } else {
        const n = clamp(cfg.bots, 1, 5);
        for (let i = 0; i < n; i++) this.actors.push(this.makeBot(10 + i, i, false));
      }
    }
    this.phase = "play";
    this.cam.x = this.player.x - this.cssW / 2;
    this.cam.y = this.player.y - this.cssH * 0.56;
    this.toast(this.modeTitle(), this.map.name);
    this.emit(null);
  }

  togglePause() {
    if (this.phase === "play") {
      this.phase = "pause";
      audio.jet(false);
      this.emit(null);
    } else if (this.phase === "pause") {
      this.phase = "play";
      this.emit(null);
    }
  }

  restart() {
    if (this.cfg) this.begin(this.cfg);
  }

  toMenu() {
    this.phase = "menu";
    audio.jet(false);
    this.bus.forced = null;
    this.emit(null);
  }

  private emit(result: Snapshot["result"]) {
    this.hooks.onSnapshot({ phase: this.phase, result });
  }

  private modeTitle() {
    const id = this.cfg?.mode ?? "dm";
    if (id === "dm") return "DEATHMATCH";
    if (id === "team") return "TEAM BATTLE";
    if (id === "survival") return "SURVIVAL";
    if (id === "koth") return "KING OF THE HILL";
    if (id === "gun") return "GUN GAME";
    return "TRAINING";
  }

  private makeActor(o: {
    name: string;
    bot: boolean;
    team: number;
    classId: ClassId;
    weapon: WeaponId;
    suit: string;
    suit2: string;
    visor: string;
    spawn: { x: number; y: number };
  }): Actor {
    const cls = classById(o.classId);
    const w = 28 * cls.scale;
    const h = 48 * cls.scale;
    const gun = weaponById(o.weapon);
    const a: Actor = {
      id: this.nextId++,
      name: o.name,
      bot: o.bot,
      dummy: false,
      drone: false,
      boss: false,
      ai: o.bot,
      team: o.team,
      classId: o.classId,
      x: o.spawn.x,
      y: o.spawn.y + 24 - h / 2,
      vx: 0,
      vy: 0,
      w,
      h,
      hp: cls.hp,
      hpMax: cls.hp,
      armor: cls.armor,
      armorMax: Math.max(50, cls.armor),
      fuel: cls.fuel,
      fuelMax: cls.fuel,
      speedMul: cls.speed,
      alive: true,
      respawn: 0,
      invuln: o.bot ? 0.4 : 1.3,
      onGround: false,
      onIce: false,
      groundId: -1,
      aim: 0,
      aimX: o.spawn.x + 80,
      aimY: o.spawn.y,
      weapon: o.weapon,
      mag: gun.mag,
      reload: 0,
      fireCd: 0,
      semi: false,
      grenades: cls.grenades,
      mines: cls.mines,
      grenadeMax: cls.grenades,
      mineMax: cls.mines,
      kills: 0,
      deaths: 0,
      gunStep: 0,
      suit: o.suit,
      suit2: o.suit2,
      visor: o.visor,
      buffs: emptyBuff(),
      flash: 0,
      stun: 0,
      dashT: 0,
      grapple: null,
      gadgetCd: 0.4,
      jetting: false,
      dual: false,
      think: Math.random() * 0.3,
      meleeCd: 0,
      hill: 0,
      shots: 0,
      hits: 0,
      walk: 0,
      squash: 1,
      drop: 0,
      multi: 0,
      multiT: 0,
      streak: 0,
      flameTick: 0,
      wishL: false,
      wishR: false,
      wishJet: false,
      wishDown: false,
      wishFire: false,
      wishNade: false,
      wishMine: false,
      wishMelee: false,
      wishGadget: false,
      homeX: o.spawn.x,
      homeY: o.spawn.y + 24 - h / 2,
    };
    if (this.cfg?.diff === "hard" && o.bot) {
      a.hpMax = Math.round(a.hpMax * 1.2);
      a.hp = a.hpMax;
    }
    if (this.cfg?.diff === "easy" && o.bot) {
      a.hpMax = Math.round(a.hpMax * 0.85);
      a.hp = a.hpMax;
    }
    return a;
  }

  private makeBot(team: number, index: number, ally: boolean): Actor {
    const guns: WeaponId[] = ["magnum", "ripper", "ranger", "scatter", "longshot", "boom", "arc"];
    const classes: ClassId[] = ["scout", "striker", "vanguard", "sapper"];
    const classId = classes[(index + team) % classes.length]!;
    const weapon = this.rules.gun ? "magnum" : guns[(index * 3 + team) % guns.length]!;
    const spawn = this.map.spawns[(index * 2 + 1) % this.map.spawns.length]!;
    const suit = ally ? "#3aa0c8" : BOT_SUITS[index % BOT_SUITS.length]!;
    const bot = this.makeActor({
      name: BOT_NAMES[index % BOT_NAMES.length]!,
      bot: true,
      team,
      classId,
      weapon,
      suit,
      suit2: "#1a1e28",
      visor: ally ? "#e7fff8" : "#1b1e27",
      spawn,
    });
    return bot;
  }

  private resize() {
    const r = this.canvas.getBoundingClientRect();
    this.cssW = Math.max(320, r.width);
    this.cssH = Math.max(240, r.height);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(this.cssW * this.dpr);
    this.canvas.height = Math.floor(this.cssH * this.dpr);
  }

  private frame = (now: number) => {
    if (this.dead) return;
    const raw = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.resize();
    audio.setVolumes(this.bus.settings.sfx, this.bus.settings.music);
    audio.tick(raw);
    if (this.phase === "play" && this.hitStop > 0) this.hitStop -= raw;
    else if (this.phase === "play") this.update(Math.min(0.033, raw));
    else if (this.phase === "menu") {
      this.attract += raw;
      const span = Math.max(0, this.map.width - this.cssW);
      this.cam.x = (Math.sin(this.attract * 0.12) * 0.5 + 0.5) * span;
      this.cam.y = clamp(this.map.ground - this.cssH + 40, -40, Math.max(-40, this.map.height - this.cssH));
    }
    this.draw();
    this.raf = requestAnimationFrame(this.frame);
  };

  private update(dt: number) {
    this.time += dt;
    if (this.rules.survival) this.updateWaves(dt);
    if (this.timeLeft > 0) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.decideTimeout();
        return;
      }
    }
    if (this.rules.crates && !this.rules.training) {
      this.crateT -= dt;
      if (this.crateT <= 0) {
        this.crateT = 14;
        this.spawnCrate();
      }
    }
    for (const s of this.solids) {
      if (s.kind === "move" && s.baseX != null) {
        s.px = s.x;
        s.x = s.baseX + Math.sin(this.time * (s.freq ?? 0.7) + (s.phase ?? 0)) * (s.amp ?? 120);
        s.dx = s.x - (s.px ?? s.x);
      } else s.dx = 0;
    }
    const wish = this.readWish();
    if (wish.reload) this.tryReload(this.player);
    if (wish.dual && weaponById(this.player.weapon).dual && !this.rules.gun) this.player.dual = !this.player.dual;
    for (const a of this.actors) this.updateActor(a, dt, a === this.player ? wish : null);
    this.updateProjs(dt);
    this.updateTurrets(dt);
    this.updateDrops(dt);
    this.updateParts(dt);
    if (this.rules.koth) this.scoreHill(dt);
    this.updateCam(dt);
    this.trauma = Math.max(0, this.trauma - dt * 1.5);
    this.pain = Math.max(0, this.pain - dt);
    this.hintT = Math.max(0, this.hintT - dt);
    for (const f of this.feed) f.life -= dt;
    this.feed = this.feed.filter((f) => f.life > 0);
    if (this.banner) {
      this.banner.life -= dt;
      if (this.banner.life <= 0) this.banner = null;
    }
    audio.jet(this.phase === "play" && !!this.player?.jetting && this.player.alive);
    this.pressed.clear();
    this.checkEnd();
  }

  private updateWaves(dt: number) {
    if (!this.player?.alive) return;
    const enemies = this.actors.some((a) => a.bot && a.alive);
    if (this.spawnHold > 0) {
      this.spawnHold -= dt;
      if (this.spawnHold <= 0) {
        this.wave += 1;
        if (this.wave > 1) {
          this.player.hp = clamp(this.player.hp + 28, 0, this.player.hpMax);
          this.player.grenades = this.player.grenadeMax;
          this.float(this.player.x, this.player.y - 30, "+28", "#2ec4b6");
        }
        this.toast(`WAVE ${this.wave}`, this.wave % 5 === 0 ? "Colossus inbound" : "Hold the outpost");
        this.spawnWave();
        this.spawnCrate();
      }
    } else if (!enemies) {
      if (this.wave >= 12) {
        this.endMatch("SECTOR CLEAR", true);
        return;
      }
      this.spawnHold = 2.5;
    }
  }

  private spawnWave() {
    const n = Math.min(6, 1 + this.wave);
    for (let i = 0; i < n; i++) {
      const b = this.makeBot(1, (this.wave * 3 + i) % 8, false);
      const hp = Math.round((78 + this.wave * 10) * (this.cfg?.diff === "hard" ? 1.15 : this.cfg?.diff === "easy" ? 0.85 : 1));
      b.hpMax = hp;
      b.hp = hp;
      b.team = 1;
      this.actors.push(b);
    }
    if (this.wave % 5 === 0) {
      const boss = this.makeBot(1, 0, false);
      boss.boss = true;
      boss.name = "COLOSSUS";
      boss.classId = "vanguard";
      boss.w = 46;
      boss.h = 72;
      boss.hpMax = 240 + this.wave * 24;
      boss.hp = boss.hpMax;
      boss.weapon = "boom";
      boss.mag = 4;
      boss.speedMul = 0.7;
      boss.suit = "#c4492e";
      boss.suit2 = "#5c1e14";
      boss.visor = "#f0a202";
      this.actors.push(boss);
      this.toast("COLOSSUS", "Rocket armor on the field");
    }
  }

  private readWish(): Wish {
    const b = this.bus;
    const tap = (code: string) => this.pressed.has(code);
    if (b.forced) {
      const f = b.forced;
      return {
        left: f.has("KeyA") || f.has("ArrowLeft"),
        right: f.has("KeyD") || f.has("ArrowRight"),
        jet: f.has("KeyW") || f.has("ArrowUp") || f.has("Space"),
        down: f.has("KeyS") || f.has("ArrowDown"),
        fire: false,
        nade: false,
        mine: false,
        melee: false,
        gadget: false,
        reload: false,
        dual: false,
        pickup: false,
      };
    }
    const aimMag = hypot(b.aimX, b.aimY);
    return {
      left: this.held.has("KeyA") || this.held.has("ArrowLeft") || b.left || b.stickX < -0.28,
      right: this.held.has("KeyD") || this.held.has("ArrowRight") || b.right || b.stickX > 0.28,
      jet: this.held.has("KeyW") || this.held.has("ArrowUp") || this.held.has("Space") || b.jet || b.stickY < -0.38,
      down: this.held.has("KeyS") || this.held.has("ArrowDown") || b.stickY > 0.48,
      fire: b.mouseDown || b.fire || (b.aimOn && aimMag > 0.42),
      nade: tap("KeyG") || b.grenade,
      mine: tap("KeyC") || b.mine,
      melee: tap("KeyF") || b.melee,
      gadget: tap("KeyQ") || b.gadget,
      reload: tap("KeyR") || b.reload,
      dual: tap("KeyV") || b.dual,
      pickup: tap("KeyE") || b.pickup,
    };
  }

  private consumeEdges() {
    const b = this.bus;
    const edges = {
      nade: b.grenade || this.pressed.has("KeyG"),
      mine: b.mine || this.pressed.has("KeyC"),
      melee: b.melee || this.pressed.has("KeyF"),
      gadget: b.gadget || this.pressed.has("KeyQ"),
      reload: b.reload || this.pressed.has("KeyR"),
      dual: b.dual || this.pressed.has("KeyV"),
      pickup: b.pickup || this.pressed.has("KeyE"),
    };
    b.grenade = false;
    b.mine = false;
    b.melee = false;
    b.gadget = false;
    b.reload = false;
    b.dual = false;
    b.pickup = false;
    b.pause = false;
    return edges;
  }

  private updateActor(a: Actor, dt: number, playerWish: Wish | null) {
    a.fireCd = Math.max(0, a.fireCd - dt);
    a.meleeCd = Math.max(0, a.meleeCd - dt);
    a.gadgetCd = Math.max(0, a.gadgetCd - dt);
    a.invuln = Math.max(0, a.invuln - dt);
    a.stun = Math.max(0, a.stun - dt);
    a.flash = Math.max(0, a.flash - dt);
    a.flameTick = Math.max(0, a.flameTick - dt);
    a.drop = Math.max(0, a.drop - dt);
    a.buffs.dmg = Math.max(0, a.buffs.dmg - dt);
    a.buffs.speed = Math.max(0, a.buffs.speed - dt);
    a.buffs.fuelInf = Math.max(0, a.buffs.fuelInf - dt);
    a.buffs.cloak = Math.max(0, a.buffs.cloak - dt);
    a.multiT = Math.max(0, a.multiT - dt);
    if (a.multiT <= 0) a.multi = 0;
    if (a.reload > 0) {
      a.reload -= dt;
      if (a.reload <= 0) {
        a.reload = 0;
        if (!this.rules.infiniteAmmo) a.mag = weaponById(a.weapon).mag;
      }
    }
    if (!a.alive) {
      if (!this.rules.respawn && !a.dummy && !a.drone) return;
      a.respawn -= dt;
      if (a.respawn <= 0) this.revive(a);
      return;
    }
    if (a.drone) {
      a.x = a.homeX + Math.sin(this.time * 0.75 + a.id) * 640;
      a.y = a.homeY + Math.sin(this.time * 1.35) * 80;
      a.aim = Math.sin(this.time) > 0 ? 0 : Math.PI;
      return;
    }
    if (a.onGround && a.groundId >= 0) {
      const s = this.solids[a.groundId];
      if (s && !s.dead && s.dx) a.x += s.dx;
    }
    let wish: Wish;
    if (playerWish) {
      const edges = this.consumeEdges();
      wish = { ...playerWish, ...edges, mine: edges.mine };
      this.aimPlayer(a, wish);
    } else if (a.dummy) {
      a.aim = Math.sin(this.time * 0.8 + a.id) * 0.4;
      return;
    } else {
      this.think(a, dt);
      wish = {
        left: a.wishL,
        right: a.wishR,
        jet: a.wishJet,
        down: a.wishDown,
        fire: a.wishFire,
        nade: a.wishNade,
        mine: a.wishMine,
        melee: a.wishMelee,
        gadget: a.wishGadget,
        reload: false,
        dual: false,
        pickup: false,
      };
      a.wishNade = false;
      a.wishMine = false;
      a.wishMelee = false;
      a.wishGadget = false;
    }
    if (a.stun > 0) {
      wish.left = false;
      wish.right = false;
      wish.jet = false;
      wish.fire = false;
      wish.gadget = false;
    }
    if (wish.down && a.onGround && a.groundId >= 0 && this.solids[a.groundId]?.kind === "oneway") a.drop = 0.25;
    const wasGround = a.onGround;
    const iced = wasGround && a.groundId >= 0 && this.solids[a.groundId]?.kind === "ice";
    a.onGround = false;
    a.onIce = false;
    if (a.dashT > 0) {
      a.dashT -= dt;
      a.vy += 280 * dt;
    } else {
      const speed = 275 * a.speedMul * (a.buffs.speed > 0 ? 1.34 : 1);
      let ax = 0;
      if (wish.left) ax -= 1;
      if (wish.right) ax += 1;
      const accel = iced ? 520 : wasGround ? 2800 : 1700;
      a.vx += ax * accel * dt;
      const max = speed * (iced ? 1.35 : 1);
      if (ax === 0) {
        const fr = wasGround ? (iced ? 1.15 : 10) : 1.15;
        a.vx *= Math.exp(-fr * dt);
      } else if (Math.abs(a.vx) > max && Math.sign(a.vx) === Math.sign(ax)) {
        a.vx = Math.sign(a.vx) * max;
      }
      const canJet = (a.fuel > 0.5 || a.buffs.fuelInf > 0 || this.rules.infiniteFuel) && wish.jet;
      if (canJet) {
        a.vy -= 1120 * dt;
        if (a.vy < -390) a.vy = -390;
        if (a.buffs.fuelInf <= 0 && !this.rules.infiniteFuel) a.fuel = Math.max(0, a.fuel - 34 * dt);
        a.jetting = true;
      } else a.jetting = false;
      if (wish.down) a.vy += 980 * dt;
    }
    if (!a.jetting) a.fuel = Math.min(a.fuelMax, a.fuel + (wasGround ? 26 : 10) * dt);
    if (a.grapple) {
      a.grapple.life -= dt;
      const dx = a.grapple.x - a.x;
      const dy = a.grapple.y - a.y;
      const d = hypot(dx, dy) || 1;
      a.vx += (dx / d) * 1700 * dt;
      a.vy += (dy / d) * 1700 * dt;
      if (d < 26 || a.grapple.life <= 0) a.grapple = null;
    }
    a.vy += 1500 * dt;
    if (a.vy > 840) a.vy = 840;
    a.x += a.vx * dt;
    this.resolveX(a);
    const prevFeet = a.y + a.h / 2;
    a.y += a.vy * dt;
    this.resolveY(a, prevFeet);
    if (!a.onGround) a.groundId = -1;
    if (a.onGround && !wasGround) a.squash = 1.38;
    a.squash += (1 - a.squash) * (1 - Math.exp(-8 * dt));
    a.walk += Math.abs(a.vx) * dt * 0.04;
    a.x = clamp(a.x, a.w / 2 + 2, this.map.width - a.w / 2 - 2);
    if (a.y < a.h / 2) {
      a.y = a.h / 2;
      a.vy = Math.max(0, a.vy);
    }
    if (a.jetting) this.burst(a.x, a.y + a.h * 0.2, 1, "#f0a202", 40, 0.25, 2.2);
    if (this.rules.gun && a.gunStep >= LADDER.length) wish.fire = false;
    if (wish.fire) this.tryFire(a);
    else a.semi = false;
    if (a.bot && a.fireCd <= 0) a.semi = false;
    if (wish.nade) this.throwNade(a);
    if (wish.mine) this.throwMine(a);
    if (wish.melee) this.melee(a);
    if (wish.gadget) this.gadget(a);
    if (playerWish && wish.pickup) this.tryPickup(a);
    else if (a.bot) this.botPickup(a);
  }

  private aimPlayer(a: Actor, wish: Wish) {
    const b = this.bus;
    if (b.forced) {
      if (wish.left && !wish.right) a.aim = Math.PI;
      else if (wish.right && !wish.left) a.aim = 0;
    } else if (b.aimOn) {
      const mag = hypot(b.aimX, b.aimY) || 1;
      a.aim = Math.atan2(b.aimY, b.aimX);
      a.aimX = a.x + (b.aimX / mag) * 220;
      a.aimY = a.y + (b.aimY / mag) * 220;
    } else if (b.pointerAimed && b.mouseOn) {
      a.aimX = b.mouseX + this.cam.x;
      a.aimY = b.mouseY + this.cam.y;
      a.aim = Math.atan2(a.aimY - a.y, a.aimX - a.x);
    } else {
      if (wish.left && !wish.right) a.aim = Math.PI;
      else if (wish.right && !wish.left) a.aim = 0;
      a.aimX = a.x + Math.cos(a.aim) * 180;
      a.aimY = a.y + Math.sin(a.aim) * 180;
    }
  }

  private think(a: Actor, dt: number) {
    a.think -= dt;
    if (a.think > 0) return;
    const diff = this.cfg?.diff ?? "normal";
    a.think = diff === "easy" ? 0.3 : diff === "hard" ? 0.11 : 0.18;
    let best: Actor | null = null;
    let bestD = 1e9;
    for (const o of this.actors) {
      if (!o.alive || o.id === a.id || !this.hostile(a, o)) continue;
      if (o.buffs.cloak > 0 && hypot(o.x - a.x, o.y - a.y) > 170) continue;
      const d = hypot(o.x - a.x, o.y - a.y);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    a.wishL = false;
    a.wishR = false;
    a.wishJet = false;
    a.wishFire = false;
    if (!best) {
      a.wishL = Math.sin(this.time * 0.7 + a.id) > 0.2;
      a.wishR = !a.wishL;
      a.aim = a.wishL ? Math.PI : 0;
      return;
    }
    const jitter = diff === "easy" ? 0.22 : diff === "hard" ? 0.04 : 0.1;
    a.aim = Math.atan2(best.y - a.y, best.x - a.x) + (Math.random() - 0.5) * jitter;
    const sees = this.los(a.x, a.y, best.x, best.y);
    const range = weaponById(a.weapon).range;
    if (sees && bestD < range * 0.95) {
      a.wishFire = true;
      const s = Math.sin(this.time * 2.4 + a.id * 2);
      a.wishL = s < -0.15;
      a.wishR = s > 0.15;
    } else {
      a.wishL = best.x < a.x - 18;
      a.wishR = best.x > a.x + 18;
    }
    if (best.y < a.y - 70 || !sees) a.wishJet = a.fuel > 20;
    if (a.hp < a.hpMax * 0.32 && bestD < 240) {
      a.wishL = best.x > a.x;
      a.wishR = best.x < a.x;
      a.wishJet = true;
    }
    const aheadX = a.x + (a.wishR ? 22 : a.wishL ? -22 : 0);
    if ((a.wishL || a.wishR) && this.solidAt(aheadX, a.y, true) && a.onGround) a.wishJet = true;
    if (!a.onGround && a.vy > 160 && a.fuel > 8) a.wishJet = true;
    if (a.wishJet && a.fuel < 14 && a.vy < 120 && best.y > a.y - 40) a.wishJet = false;
    if (a.grenades > 0 && sees && bestD > 140 && bestD < 460 && Math.random() < 0.12) a.wishNade = true;
    if (a.mines > 0 && a.onGround && Math.random() < 0.04) a.wishMine = true;
    if (bestD < 54 && Math.random() < 0.4) a.wishMelee = true;
    if (a.gadgetCd <= 0) {
      if (a.classId === "scout" && bestD > 260 && Math.random() < 0.35) a.wishGadget = true;
      if (a.classId === "striker" && best.y < a.y - 110) a.wishGadget = true;
      if (a.classId === "vanguard" && bestD < 78) a.wishGadget = true;
      if (a.classId === "sapper" && a.onGround && sees && Math.random() < 0.5) a.wishGadget = true;
    }
    if (a.hp < a.hpMax * 0.5) {
      const crate = this.drops.find((d) => d.kind === "crate");
      if (crate && hypot(crate.x - a.x, crate.y - a.y) < 360) {
        a.wishL = crate.x < a.x - 10;
        a.wishR = crate.x > a.x + 10;
      }
    }
  }

  private resolveX(a: Actor) {
    const box = () => ({ x: a.x - a.w / 2, y: a.y - a.h / 2, w: a.w, h: a.h });
    for (const s of this.solids) {
      if (s.dead || s.kind === "oneway") continue;
      if (!overlaps(box(), s)) continue;
      if (a.vx > 0) a.x = s.x - a.w / 2 - 0.05;
      else if (a.vx < 0) a.x = s.x + s.w + a.w / 2 + 0.05;
      else a.x += a.x < s.x + s.w / 2 ? -2 : 2;
      a.vx = 0;
    }
  }

  private resolveY(a: Actor, prevFeet: number) {
    const box = () => ({ x: a.x - a.w / 2, y: a.y - a.h / 2, w: a.w, h: a.h });
    for (let i = 0; i < this.solids.length; i++) {
      const s = this.solids[i]!;
      if (s.dead) continue;
      if (s.kind === "oneway") {
        if (a.drop > 0 || a.vy <= 0) continue;
        if (prevFeet > s.y + 8) continue;
        if (!overlaps(box(), s)) continue;
        a.y = s.y - a.h / 2 - 0.05;
        a.vy = 0;
        a.onGround = true;
        a.groundId = i;
        a.onIce = false;
        continue;
      }
      if (!overlaps(box(), s)) continue;
      if (a.vy >= 0 && prevFeet <= s.y + 10) {
        a.y = s.y - a.h / 2 - 0.05;
        a.vy = 0;
        a.onGround = true;
        a.groundId = i;
        a.onIce = s.kind === "ice";
      } else if (a.vy < 0) {
        a.y = s.y + s.h + a.h / 2 + 0.05;
        a.vy = 0;
      } else {
        a.y = s.y - a.h / 2 - 0.05;
        a.onGround = true;
        a.groundId = i;
      }
    }
  }

  private solidAt(x: number, y: number, ignoreOneway = true): Solid | null {
    for (const s of this.solids) {
      if (s.dead) continue;
      if (ignoreOneway && s.kind === "oneway") continue;
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
    }
    return null;
  }

  private los(x0: number, y0: number, x1: number, y1: number) {
    const dist = hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / 14));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (this.solidAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
    }
    return true;
  }

  private hostile(a: Actor, b: Actor) {
    if (a.id === b.id) return false;
    if (this.rules.teams) return a.team !== b.team;
    return true;
  }

  private tryFire(a: Actor) {
    if (!a.alive || a.stun > 0 || a.reload > 0) return;
    if (this.rules.gun && a.gunStep >= LADDER.length) return;
    const w = weaponById(a.weapon);
    if (a.fireCd > 0) return;
    if (!this.rules.infiniteAmmo && a.mag <= 0) {
      this.tryReload(a);
      return;
    }
    if (!w.auto && a.semi) return;
    a.semi = true;
    const dual = a.dual && w.dual ? 2 : 1;
    for (let s = 0; s < dual; s++) {
      if (!this.rules.infiniteAmmo && a.mag <= 0) break;
      if (!this.rules.infiniteAmmo) a.mag -= 1;
      const off = dual === 2 ? (s === 0 ? -0.22 : 0.22) : 0;
      for (let p = 0; p < w.pellets; p++) {
        const spread = (Math.random() - 0.5) * w.spread * 2;
        this.shoot(a, w, a.aim + spread + off);
      }
    }
    const rate = a.bot ? (this.cfg?.diff === "easy" ? 1.65 : this.cfg?.diff === "hard" ? 0.92 : 1.2) : 1;
    a.fireCd = (60 / w.rpm) * rate;
    a.shots += 1;
    this.trauma += a === this.player ? (w.kind === "rocket" || w.kind === "hitscan" ? 0.16 : 0.05) : 0;
    const kind =
      w.kind === "rocket"
        ? "rocket"
        : w.kind === "hitscan"
          ? "sniper"
          : w.kind === "flame"
            ? "flame"
            : w.kind === "orb"
              ? "energy"
              : w.id === "scatter"
                ? "shot"
                : w.id === "ripper"
                  ? "smg"
                  : w.id === "magnum"
                    ? "pistol"
                    : "rifle";
    if (a === this.player || hypot(a.x - this.player.x, a.y - this.player.y) < 700) audio.play(kind);
    if (!this.rules.infiniteAmmo && a.mag <= 0) this.tryReload(a);
  }

  private tryReload(a: Actor) {
    if (this.rules.infiniteAmmo || a.reload > 0) return;
    const w = weaponById(a.weapon);
    if (a.mag >= w.mag) return;
    a.reload = w.reload;
  }

  private muzzle(a: Actor) {
    const reach = 30 * (a.h / 48);
    return { x: a.x + Math.cos(a.aim) * reach, y: a.y - 4 + Math.sin(a.aim) * reach };
  }

  private shoot(a: Actor, w: Weapon, ang: number, origin?: { x: number; y: number }) {
    const m = origin ?? this.muzzle(a);
    this.burst(m.x, m.y, 3, "#ffe7a3", 80, 0.08, 0);
    if (w.kind === "hitscan") {
      this.hitscan(a, w, ang, m.x, m.y);
      return;
    }
    const speed = w.speed;
    this.projs.push({
      x: m.x,
      y: m.y,
      px: m.x,
      py: m.y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      life: w.kind === "flame" ? 0.22 : w.range / speed,
      dmg: w.dmg * (a.boss ? 0.7 : 1),
      owner: a.id,
      team: a.team,
      kind: w.kind === "rocket" ? "rocket" : w.kind === "orb" ? "orb" : w.kind === "flame" ? "flame" : "bullet",
      r: w.kind === "rocket" ? 5 : w.kind === "orb" ? 4 : 2.5,
      splash: w.splash,
      grav: 0,
      live: true,
      weapon: w.id,
      fuse: 0,
      armed: false,
      armT: 0,
      ang,
    });
  }

  private hitscan(a: Actor, w: Weapon, ang: number, x0: number, y0: number) {
    const len = w.range;
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    let best = 1;
    let hit: Actor | null = null;
    let wood: Solid | null = null;
    for (const s of this.solids) {
      if (s.dead || s.kind === "oneway") continue;
      const t = segBox(x0, y0, dx, dy, s);
      if (t != null && t < best) {
        best = t;
        hit = null;
        wood = s.kind === "wood" ? s : null;
      }
    }
    for (const o of this.actors) {
      if (!o.alive || o.id === a.id || !this.hostile(a, o)) continue;
      const t = segBox(x0, y0, dx, dy, { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h });
      if (t != null && t < best) {
        best = t;
        hit = o;
        wood = null;
      }
    }
    const hx = x0 + dx * best;
    const hy = y0 + dy * best;
    this.beams.push({ x0, y0, x1: hx, y1: hy, life: 0.07, color: "#e8fbff" });
    if (wood) this.chipWood(wood, w.dmg);
    if (hit) this.applyBullet(a, hit, w, hy, ang);
    else if (!hit) this.decal(hx, hy, ang);
  }

  private applyBullet(a: Actor, o: Actor, w: Weapon, hy: number, ang: number) {
    const head = (w.kind === "bullet" || w.kind === "hitscan") && hy < o.y - o.h * 0.2;
    const mul = head ? (w.kind === "hitscan" || w.id === "magnum" || w.id === "ranger" ? 1.85 : 1.3) : 1;
    this.hurt(o, w.dmg * mul, a, head);
    o.vx += Math.cos(ang) * (head ? 70 : 22);
    if (head && a === this.player) this.float(o.x, o.y - o.h * 0.7, "HEAD", "#f0a202");
  }

  private updateProjs(dt: number) {
    for (const p of this.projs) {
      if (!p.live) continue;
      p.life -= dt;
      p.px = p.x;
      p.py = p.y;
      if (p.kind === "orb") {
        let nearest: Actor | null = null;
        let nd = 240;
        const owner = this.actors.find((a) => a.id === p.owner) ?? null;
        for (const o of this.actors) {
          if (!o.alive) continue;
          if (owner && !this.hostile(owner, o)) continue;
          const d = hypot(o.x - p.x, o.y - p.y);
          if (d < nd) {
            nd = d;
            nearest = o;
          }
        }
        if (nearest) {
          const want = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          const cur = Math.atan2(p.vy, p.vx);
          let diff = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
          diff = clamp(diff, -2.2 * dt, 2.2 * dt);
          const sp = hypot(p.vx, p.vy);
          const na = cur + diff;
          p.vx = Math.cos(na) * sp;
          p.vy = Math.sin(na) * sp;
        }
      }
      if (p.kind === "nade" || p.kind === "mine") {
        p.vy += (p.grav || 980) * dt;
        const nx = p.x + p.vx * dt;
        const ny = p.y + p.vy * dt;
        if (this.solidAt(nx, p.y, false)) p.vx *= -0.42;
        else p.x = nx;
        if (this.solidAt(p.x, ny, false)) {
          p.vy *= -0.38;
          p.vx *= 0.86;
        } else p.y = ny;
        if (p.kind === "nade") {
          p.fuse -= dt;
          if (p.fuse <= 0) {
            p.live = false;
            this.explode(p.x, p.y, p.dmg, p.splash, p.owner);
          }
        } else {
          p.armT -= dt;
          if (!p.armed && p.armT <= 0 && this.solidAt(p.x, p.y + 10, false)) p.armed = true;
          if (p.armed) {
            for (const o of this.actors) {
              if (!o.alive || o.id === p.owner) continue;
              const owner = this.actors.find((a) => a.id === p.owner);
              if (owner && !this.hostile(owner, o)) continue;
              if (hypot(o.x - p.x, o.y - p.y) < 48) {
                p.live = false;
                this.explode(p.x, p.y, p.dmg, p.splash, p.owner);
                break;
              }
            }
          }
          if (p.life <= 0) p.live = false;
        }
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const dx = p.x - p.px;
      const dy = p.y - p.py;
      let hitSolid: Solid | null = null;
      let hitT = 1;
      for (const s of this.solids) {
        if (s.dead || s.kind === "oneway") continue;
        const t = segBox(p.px, p.py, dx, dy, s);
        if (t != null && t < hitT) {
          hitT = t;
          hitSolid = s;
        }
      }
      let hitActor: Actor | null = null;
      const owner = this.actors.find((a) => a.id === p.owner) ?? null;
      for (const o of this.actors) {
        if (!o.alive || o.id === p.owner) continue;
        if (owner && !this.hostile(owner, o)) continue;
        const t = segBox(p.px, p.py, dx, dy, { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h });
        if (t != null && t < hitT) {
          hitT = t;
          hitActor = o;
          hitSolid = null;
        }
      }
      if (hitActor || hitSolid) {
        const hx = p.px + dx * hitT;
        const hy = p.py + dy * hitT;
        p.x = hx;
        p.y = hy;
        if (p.kind === "rocket" || p.kind === "orb") {
          p.live = false;
          this.explode(hx, hy, p.dmg, p.splash || (p.kind === "orb" ? 30 : 90), p.owner);
        } else if (p.kind === "flame") {
          if (hitSolid?.kind === "wood") this.chipWood(hitSolid, p.dmg);
          if (hitActor && hitActor.flameTick <= 0) {
            const wpn = weaponById(p.weapon);
            if (owner) this.hurt(hitActor, p.dmg, owner, false);
            hitActor.flameTick = 0.07;
            void wpn;
          }
          if (hitSolid) p.live = false;
        } else {
          p.live = false;
          if (hitSolid?.kind === "wood") this.chipWood(hitSolid, p.dmg);
          if (hitActor && owner) {
            const wpn = weaponById(p.weapon);
            this.applyBullet(owner, hitActor, wpn, hy, Math.atan2(dy, dx));
          }
          if (hitSolid) this.decal(hx, hy, Math.atan2(dy, dx));
        }
      }
      if (p.kind === "flame") this.burst(p.x, p.y, 1, Math.random() > 0.5 ? "#f0a202" : "#ff5d4a", 20, 0.2, -20);
      if (p.kind === "rocket" && Math.random() < 0.8) this.burst(p.x, p.y, 1, "#cfd6e4", 30, 0.35, 0);
      if (p.life <= 0 && p.live) {
        if (p.kind === "rocket" || p.kind === "orb") this.explode(p.x, p.y, p.dmg * 0.7, p.splash || 40, p.owner);
        p.live = false;
      }
    }
    this.projs = this.projs.filter((p) => p.live);
    if (this.projs.length > 90) this.projs.splice(0, this.projs.length - 90);
  }

  private throwNade(a: Actor) {
    if (a.grenades <= 0 || a.stun > 0) return;
    a.grenades -= 1;
    const m = this.muzzle(a);
    this.projs.push({
      x: m.x,
      y: m.y,
      px: m.x,
      py: m.y,
      vx: Math.cos(a.aim) * 460 + a.vx * 0.2,
      vy: Math.sin(a.aim) * 460 - 80,
      life: 3,
      dmg: 68,
      owner: a.id,
      team: a.team,
      kind: "nade",
      r: 5,
      splash: 108,
      grav: 980,
      live: true,
      weapon: a.weapon,
      fuse: 1.35,
      armed: false,
      armT: 0,
      ang: a.aim,
    });
    audio.play("click");
  }

  private throwMine(a: Actor) {
    if (a.mines <= 0 || a.stun > 0) return;
    a.mines -= 1;
    const m = this.muzzle(a);
    this.projs.push({
      x: m.x,
      y: m.y,
      px: m.x,
      py: m.y,
      vx: Math.cos(a.aim) * 280,
      vy: Math.sin(a.aim) * 280 - 40,
      life: 16,
      dmg: 64,
      owner: a.id,
      team: a.team,
      kind: "mine",
      r: 5,
      splash: 96,
      grav: 1100,
      live: true,
      weapon: a.weapon,
      fuse: 0,
      armed: false,
      armT: 0.45,
      ang: a.aim,
    });
  }

  private melee(a: Actor) {
    if (a.meleeCd > 0 || a.stun > 0) return;
    a.meleeCd = 0.42;
    a.vx += Math.cos(a.aim) * 160;
    a.vy += Math.sin(a.aim) * 80;
    audio.play("melee");
    const knife = this.rules.gun && a.gunStep >= LADDER.length;
    let connected = false;
    for (const o of this.actors) {
      if (!o.alive || !this.hostile(a, o)) continue;
      const d = hypot(o.x - a.x, o.y - a.y);
      if (d > 58 + a.w * 0.3) continue;
      const ang = Math.atan2(o.y - a.y, o.x - a.x);
      const diff = Math.atan2(Math.sin(ang - a.aim), Math.cos(ang - a.aim));
      if (Math.abs(diff) > 1.1) continue;
      this.hurt(o, knife ? 58 : 40, a, false);
      o.vx += Math.cos(a.aim) * 180;
      o.stun = Math.max(o.stun, 0.18);
      connected = true;
    }
    for (const t of this.turrets) {
      if (t.team === a.team) continue;
      if (hypot(t.x - a.x, t.y - a.y) < 60) t.hp -= 30;
    }
    this.burst(a.x + Math.cos(a.aim) * 24, a.y + Math.sin(a.aim) * 16, 5, "#eef2f8", 90, 0.12, 0);
    if (connected) this.trauma += a === this.player ? 0.12 : 0;
    if (knife && connected) {
      /* promotion happens in hurt→kill */
    }
  }

  private gadget(a: Actor) {
    if (a.gadgetCd > 0 || a.stun > 0 || !a.alive) return;
    if (a.classId === "scout") {
      a.vx = Math.cos(a.aim) * 780;
      a.vy = Math.sin(a.aim) * 780;
      a.dashT = 0.15;
      a.gadgetCd = 2.25;
      this.burst(a.x, a.y, 8, "#2ec4b6", 160, 0.25, 0);
      audio.play("energy");
    } else if (a.classId === "striker") {
      const len = 480;
      const dx = Math.cos(a.aim) * len;
      const dy = Math.sin(a.aim) * len;
      let bestT = 1;
      let hx = 0;
      let hy = 0;
      let hit = false;
      for (const s of this.solids) {
        if (s.dead || s.kind === "oneway") continue;
        const t = segBox(a.x, a.y, dx, dy, s);
        if (t != null && t < bestT && t > 0.04) {
          bestT = t;
          hx = a.x + dx * t;
          hy = a.y + dy * t;
          hit = true;
        }
      }
      if (hit) {
        a.grapple = { x: hx, y: hy, life: 0.85 };
        a.gadgetCd = 2.8;
        audio.play("click");
      } else a.gadgetCd = 0.35;
    } else if (a.classId === "vanguard") {
      a.gadgetCd = 2.45;
      audio.play("melee");
      this.trauma += a === this.player ? 0.2 : 0;
      for (const o of this.actors) {
        if (!o.alive || !this.hostile(a, o)) continue;
        if (hypot(o.x - a.x, o.y - a.y) > 86) continue;
        const ang = Math.atan2(o.y - a.y, o.x - a.x);
        const diff = Math.atan2(Math.sin(ang - a.aim), Math.cos(ang - a.aim));
        if (Math.abs(diff) > 0.95) continue;
        this.hurt(o, 34, a, false);
        o.stun = Math.max(o.stun, 0.55);
        o.vx += Math.cos(a.aim) * 260;
      }
      this.burst(a.x + Math.cos(a.aim) * 30, a.y, 8, "#eef2f8", 140, 0.18, 0);
    } else if (a.classId === "sapper") {
      if (this.turrets.some((t) => t.owner === a.id && t.life > 0 && t.hp > 0)) {
        a.gadgetCd = 0.3;
        return;
      }
      this.turrets.push({
        x: a.x + Math.cos(a.aim) * 20,
        y: a.onGround ? a.y + a.h / 2 - 16 : a.y,
        hp: 48,
        life: 14,
        team: a.team,
        owner: a.id,
        cd: 0.2,
        aim: a.aim,
      });
      a.gadgetCd = 11;
      audio.play("pick");
    }
  }

  private updateTurrets(dt: number) {
    for (const t of this.turrets) {
      t.life -= dt;
      t.cd -= dt;
      if (t.hp <= 0 || t.life <= 0) continue;
      let best: Actor | null = null;
      let bd = 520;
      for (const o of this.actors) {
        if (!o.alive || o.team === t.team || (this.rules.teams ? false : o.id === t.owner)) continue;
        if (this.rules.teams && o.team === t.team) continue;
        if (!this.rules.teams && o.id === t.owner) continue;
        const hostile = this.rules.teams ? o.team !== t.team : o.id !== t.owner;
        if (!hostile) continue;
        const d = hypot(o.x - t.x, o.y - t.y);
        if (d < bd && this.los(t.x, t.y, o.x, o.y)) {
          bd = d;
          best = o;
        }
      }
      if (best && t.cd <= 0) {
        t.aim = Math.atan2(best.y - t.y, best.x - t.x);
        t.cd = 0.22;
        const owner = this.actors.find((a) => a.id === t.owner);
        if (!owner?.alive) {
          t.life = 0;
          continue;
        }
        const ang = t.aim + (Math.random() - 0.5) * 0.06;
        const w = weaponById("ripper");
        this.shoot(owner, { ...w, dmg: 8, rpm: 300, spread: 0.04, pellets: 1, range: 520, speed: 860 }, ang, {
          x: t.x + Math.cos(ang) * 16,
          y: t.y,
        });
      }
    }
    this.turrets = this.turrets.filter((t) => t.life > 0 && t.hp > 0);
  }

  private hurt(o: Actor, amount: number, src: Actor | null, head: boolean) {
    if (!o.alive || o.invuln > 0) return;
    if (this.rules.training && !o.bot) return;
    let d = amount;
    if (src && src.buffs.dmg > 0) d *= 1.45;
    if (src?.bot && this.cfg?.diff === "easy" && o === this.player) d *= 0.68;
    if (src?.bot && this.cfg?.diff === "hard" && o === this.player) d *= 1.12;
    if (o.armor > 0) {
      const absorb = Math.min(o.armor, d * 0.72);
      o.armor -= absorb;
      d -= absorb;
    }
    if (d <= 0) return;
    o.hp -= d;
    o.flash = 0.09;
    if (src && src.id !== o.id) src.hits += 1;
    this.float(o.x, o.y - o.h * 0.65, `${Math.round(d)}`, head ? "#f0a202" : "#eef2f8");
    if (o === this.player) {
      this.pain = Math.min(0.7, this.pain + 0.28);
      audio.play("hurt");
    } else if (src === this.player) audio.play(head ? "head" : "hit");
    if (o.hp <= 0) this.kill(o, src);
  }

  private kill(o: Actor, src: Actor | null) {
    if (!o.alive) return;
    o.alive = false;
    o.hp = 0;
    o.deaths += 1;
    o.streak = 0;
    o.jetting = false;
    o.grapple = null;
    o.respawn = o.dummy || o.drone ? 0.85 : this.rules.respawn ? 2.35 : 999;
    this.burst(o.x, o.y, 16, o.suit, 180, 0.5, 40);
    audio.play("death");
    if (src && src.alive && src.id !== o.id) {
      src.kills += 1;
      src.multi += 1;
      src.multiT = 3.3;
      src.streak += 1;
      this.feed.unshift({ text: `${src.name}  ›  ${o.name}`, life: 4 });
      this.feed.length = Math.min(this.feed.length, 4);
      const labels = ["", "", "DOUBLE", "TRIPLE", "MEGA", "RAMPAGE", "UNSTOPPABLE"];
      if (src.multi >= 2) this.toast(labels[Math.min(src.multi, labels.length - 1)] ?? "STREAK", src.name);
      if (src.streak === 3) {
        src.fuel = src.fuelMax;
        this.float(src.x, src.y - 40, "FUEL", "#2ec4b6");
      }
      if (src.streak === 5) {
        src.buffs.dmg = 6;
        this.toast("OVERCHARGE", `${src.name} hits harder`);
      }
      if (src.streak === 7) {
        src.hp = src.hpMax;
        src.armor = Math.max(src.armor, 30);
        this.toast("SECOND WIND", src.name);
      }
      if (this.rules.gun) this.advanceGun(src);
      if (src === this.player) {
        this.hitStop = 0.045;
        this.trauma += 0.25;
        try {
          navigator.vibrate?.(12);
        } catch {
          /* ignore */
        }
      }
    }
    if (this.rules.pickups && !o.dummy && !o.drone && !this.rules.gun) {
      this.drops.push({ x: o.x, y: o.y - 10, vy: -40, kind: "weapon", weapon: o.weapon, life: 14, landed: false });
    }
    if (o === this.player && this.rules.survival) this.endMatch("OVERRUN", false);
  }

  private advanceGun(a: Actor) {
    if (a.gunStep >= LADDER.length) {
      a.gunStep = LADDER.length + 1;
      return;
    }
    a.gunStep += 1;
    if (a.gunStep < LADDER.length) {
      a.weapon = LADDER[a.gunStep]!;
      a.mag = weaponById(a.weapon).mag;
      a.reload = 0;
      if (a === this.player) this.toast(weaponById(a.weapon).name.toUpperCase(), "Gun game upgrade");
    } else if (a === this.player) this.toast("CUTTER", "Melee to finish");
  }

  private revive(a: Actor) {
    const spawn = a.dummy || a.drone ? { x: a.homeX, y: a.homeY - 24 + a.h / 2 } : this.farthestSpawn(a.team);
    a.alive = true;
    a.x = a.dummy || a.drone ? a.homeX : spawn.x;
    a.y = a.dummy || a.drone ? a.homeY : spawn.y + 24 - a.h / 2;
    a.vx = 0;
    a.vy = 0;
    a.hp = a.hpMax;
    a.armor = a === this.player ? classById(a.classId).armor : Math.min(20, a.armorMax);
    a.fuel = a.fuelMax;
    a.invuln = a.dummy ? 0.2 : 1.35;
    a.stun = 0;
    a.buffs = emptyBuff();
    a.grenades = a.grenadeMax;
    a.mines = a === this.player ? a.mineMax : Math.min(1, a.mineMax);
    if (!this.rules.gun) {
      const keep = this.cfg && a === this.player ? this.cfg.weapon : a.weapon;
      if (a === this.player && this.cfg) a.weapon = this.rules.gun ? a.weapon : keep;
    }
    if (this.rules.gun) {
      if (a.gunStep >= LADDER.length) a.weapon = "torch";
      else a.weapon = LADDER[a.gunStep] ?? "magnum";
    }
    a.mag = weaponById(a.weapon).mag;
    a.reload = 0;
    if (a.drone) {
      a.hpMax = 40;
      a.hp = 40;
    }
  }

  private farthestSpawn(team: number) {
    let best = this.map.spawns[0]!;
    let score = -1;
    for (const s of this.map.spawns) {
      let minD = 99999;
      for (const o of this.actors) {
        if (!o.alive) continue;
        if (this.rules.teams && o.team === team) continue;
        minD = Math.min(minD, hypot(o.x - s.x, o.y - s.y));
      }
      if (minD > score) {
        score = minD;
        best = s;
      }
    }
    return best;
  }

  private explode(x: number, y: number, dmg: number, radius: number, ownerId: number) {
    audio.play("boom");
    this.trauma += this.player && hypot(this.player.x - x, this.player.y - y) < 420 ? 0.55 : 0.15;
    this.hitStop = 0.035;
    this.burst(x, y, 18, "#f0a202", 220, 0.45, 20);
    this.burst(x, y, 10, "#2a3142", 80, 0.6, -10);
    const owner = this.actors.find((a) => a.id === ownerId) ?? null;
    for (const o of this.actors) {
      if (!o.alive) continue;
      const d = hypot(o.x - x, o.y - y);
      if (d > radius) continue;
      if (owner && o.id !== owner.id && !this.hostile(owner, o)) continue;
      if (o.id === ownerId && !this.rules.selfDamage) continue;
      const fall = 1 - d / radius;
      const amt = dmg * fall * (o.id === ownerId ? 0.5 : 1);
      const push = 240 * fall;
      o.vx += ((o.x - x) / (d || 1)) * push;
      o.vy += ((o.y - y) / (d || 1)) * push * 0.8;
      this.hurt(o, amt, owner, false);
    }
    for (const s of this.solids) {
      if (s.kind !== "wood" || s.dead || s.hp == null) continue;
      if (hypot(s.x + s.w / 2 - x, s.y + s.h / 2 - y) < radius) this.chipWood(s, dmg);
    }
    for (const t of this.turrets) {
      if (hypot(t.x - x, t.y - y) < radius) t.hp -= dmg * 0.6;
    }
  }

  private chipWood(s: Solid, dmg: number) {
    if (s.kind !== "wood" || s.hp == null) return;
    s.hp -= dmg;
    if (s.hp <= 0) {
      s.dead = true;
      this.burst(s.x + s.w / 2, s.y + s.h / 2, 8, "#a56b16", 140, 0.4, 80);
    }
  }

  private spawnCrate() {
    const x = 200 + Math.random() * (this.map.width - 400);
    this.drops.push({
      x,
      y: 180,
      vy: 0,
      kind: "crate",
      weapon: "magnum",
      life: 22,
      landed: false,
    });
    this.toast("CRATE DROP", "A supply box is falling");
    audio.play("banner");
  }

  private updateDrops(dt: number) {
    for (const d of this.drops) {
      d.life -= dt;
      if (!d.landed) {
        d.vy += 1400 * dt;
        d.y += d.vy * dt;
        const s = this.solidAt(d.x, d.y + 12, false);
        if (s && d.vy > 0) {
          d.y = s.y - 12;
          d.vy = 0;
          d.landed = true;
        }
      }
      for (const a of this.actors) {
        if (!a.alive) continue;
        if (hypot(a.x - d.x, a.y - d.y) > 36) continue;
        if (d.kind === "crate") {
          this.openCrate(a);
          d.life = 0;
          break;
        } else if (a === this.player && this.bus.pickup) {
          /* handled in tryPickup */
        } else if (a.bot && d.kind === "weapon" && a.hp < a.hpMax && Math.random() < 0.02) {
          a.weapon = d.weapon;
          a.mag = weaponById(d.weapon).mag;
          d.life = 0;
        }
      }
    }
    this.drops = this.drops.filter((d) => d.life > 0);
  }

  private tryPickup(a: Actor) {
    const d = this.drops.find((drop) => drop.kind === "weapon" && hypot(drop.x - a.x, drop.y - a.y) < 42);
    if (!d || this.rules.gun) return;
    a.weapon = d.weapon;
    a.mag = weaponById(d.weapon).mag;
    a.reload = 0;
    a.dual = false;
    d.life = 0;
    this.toast(weaponById(d.weapon).name.toUpperCase(), "Picked up");
    audio.play("pick");
  }

  private botPickup(a: Actor) {
    const crate = this.drops.find((d) => d.kind === "crate" && hypot(d.x - a.x, d.y - a.y) < 34);
    if (crate) {
      this.openCrate(a);
      crate.life = 0;
    }
  }

  private openCrate(a: Actor) {
    const roll = Math.random();
    if (roll < 0.18) {
      a.hp = clamp(a.hp + 45, 0, a.hpMax);
      this.float(a.x, a.y - 28, "+HP", "#7dffa8");
    } else if (roll < 0.36) {
      a.armor = clamp(a.armor + 40, 0, a.armorMax);
      this.float(a.x, a.y - 28, "+ARMOR", "#f0a202");
    } else if (roll < 0.5) {
      a.fuel = a.fuelMax;
      this.float(a.x, a.y - 28, "+FUEL", "#2ec4b6");
    } else if (roll < 0.66) {
      a.buffs.dmg = 8;
      this.float(a.x, a.y - 28, "DAMAGE", "#ff5d4a");
    } else if (roll < 0.8) {
      a.buffs.speed = 8;
      this.float(a.x, a.y - 28, "HASTE", "#c7b6ff");
    } else if (roll < 0.9) {
      a.buffs.fuelInf = 7;
      this.float(a.x, a.y - 28, "AFTERBURN", "#2ec4b6");
    } else {
      a.buffs.cloak = 5.5;
      this.float(a.x, a.y - 28, "CLOAK", "#eef2f8");
    }
    a.grenades = clamp(a.grenades + 1, 0, a.grenadeMax + 1);
    audio.play("pick");
    if (a === this.player) this.toast("SUPPLY", "Crate opened");
    if (this.rules.pickups && Math.random() < 0.45) {
      const guns: WeaponId[] = ["ripper", "scatter", "longshot", "boom", "arc", "torch", "ranger"];
      const weapon = guns[Math.floor(Math.random() * guns.length)]!;
      this.drops.push({ x: a.x + 24, y: a.y - 20, vy: -20, kind: "weapon", weapon, life: 16, landed: false });
    }
  }

  private scoreHill(dt: number) {
    const z = this.map.hillZone;
    const inside = this.actors.filter(
      (a) => a.alive && a.x > z.x && a.x < z.x + z.w && a.y > z.y - 20 && a.y < z.y + z.h,
    );
    if (inside.length === 1) inside[0]!.hill += dt * 12;
    else if (this.rules.teams && inside.length > 1) {
      const team = inside[0]!.team;
      if (inside.every((a) => a.team === team)) {
        for (const a of inside) if (a.team === team) a.hill += (dt * 12) / inside.length;
      }
    }
  }

  private updateParts(dt: number) {
    for (const p of this.parts) {
      p.life -= dt;
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    if (this.parts.length > 320) this.parts.splice(0, this.parts.length - 320);
    for (const t of this.texts) t.life -= dt;
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const b of this.beams) b.life -= dt;
    this.beams = this.beams.filter((b) => b.life > 0);
    for (const d of this.decals) d.life -= dt;
    this.decalListTrim();
  }

  private decalListTrim() {
    this.decals = this.decals.filter((d) => d.life > 0);
    if (this.decals.length > 40) this.decals.splice(0, this.decals.length - 40);
  }

  private decal(x: number, y: number, ang: number) {
    this.decals.push({ x, y, life: 8, ang });
  }

  private burst(x: number, y: number, n: number, color: string, speed: number, life: number, grav: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random());
      this.parts.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: life * (0.6 + Math.random() * 0.6),
        max: life,
        color,
        size: 1.5 + Math.random() * 2.5,
        grav,
      });
    }
  }

  private float(x: number, y: number, text: string, color: string) {
    this.texts.push({ x, y, text, life: 0.7, color });
  }

  private toast(text: string, sub: string) {
    this.banner = { text, sub, life: 1.7 };
    if (text !== "CRATE DROP") audio.play("banner");
  }

  private checkEnd() {
    if (this.phase !== "play" || this.rules.training) return;
    if (this.rules.survival) return;
    if (this.rules.gun) {
      if (this.actors.some((a) => a.gunStep > LADDER.length)) {
        const winner = this.actors.reduce((p, c) => (c.gunStep > p.gunStep ? c : p));
        this.endMatch(winner === this.player ? "LADDER CLEAR" : `${winner.name} FINISHED`, winner === this.player || (this.rules.teams && winner.team === 0));
      }
      return;
    }
    if (this.rules.koth) {
      const leader = this.actors.reduce((p, c) => (c.hill > p.hill ? c : p));
      if (leader.hill >= 100) {
        const win = leader === this.player || (this.rules.teams && leader.team === this.player.team);
        this.endMatch(win ? "ZONE LOCKED" : `${leader.name} TOOK THE ZONE`, win);
      }
      return;
    }
    if (this.rules.teams) {
      const ally = this.actors.filter((a) => a.team === 0).reduce((s, a) => s + a.kills, 0);
      const foe = this.actors.filter((a) => a.team !== 0).reduce((s, a) => s + a.kills, 0);
      if (ally >= this.rules.killLimit || foe >= this.rules.killLimit) this.endMatch(ally >= foe ? "SQUAD VICTORY" : "SQUAD DOWN", ally >= foe);
      return;
    }
    const leader = this.actors.reduce((p, c) => (c.kills > p.kills ? c : p));
    if (leader.kills >= this.rules.killLimit) {
      this.endMatch(leader === this.player ? "TOP GUN" : `${leader.name} WINS`, leader === this.player);
    }
  }

  private decideTimeout() {
    if (this.rules.koth) {
      const leader = this.actors.reduce((p, c) => (c.hill > p.hill ? c : p));
      const win = leader === this.player || (this.rules.teams && leader.team === 0 && leader.hill >= this.player.hill);
      const playerBest = !this.actors.some((a) => a !== this.player && a.hill > this.player.hill);
      this.endMatch("TIME", this.rules.teams ? win : playerBest);
      return;
    }
    if (this.rules.gun) {
      const leader = this.actors.reduce((p, c) => (c.gunStep > p.gunStep ? c : p));
      const playerBest = !this.actors.some((a) => a.gunStep > this.player.gunStep);
      this.endMatch("TIME", leader === this.player || playerBest);
      return;
    }
    if (this.rules.teams) {
      const ally = this.actors.filter((a) => a.team === 0).reduce((s, a) => s + a.kills, 0);
      const foe = this.actors.filter((a) => a.team !== 0).reduce((s, a) => s + a.kills, 0);
      this.endMatch("TIME", ally >= foe);
      return;
    }
    const playerBest = !this.actors.some((a) => a.kills > this.player.kills);
    this.endMatch("TIME", playerBest);
  }

  private endMatch(title: string, win: boolean) {
    if (this.phase !== "play" && this.phase !== "pause") return;
    this.phase = "results";
    audio.jet(false);
    const p = this.player;
    const lines = [
      `Kills ${p.kills}    Deaths ${p.deaths}`,
      p.shots > 0 ? `Shots ${p.shots}    Hits ${p.hits}` : "No shots fired",
    ];
    if (this.rules.koth) lines.push(`Zone ${Math.floor(p.hill)}`);
    if (this.rules.survival) lines.push(`Wave ${this.wave}`);
    if (this.rules.gun) lines.push(`Ladder step ${Math.min(p.gunStep, LADDER.length + 1)} / ${LADDER.length + 1}`);
    const board = [...this.actors].sort((a, b) => b.kills - a.kills || b.hill - a.hill).slice(0, 5);
    for (const a of board) lines.push(`${a.name}   ${this.rules.koth ? Math.floor(a.hill) : a.kills} / ${a.deaths}`);
    const coins = Math.max(0, Math.round(p.kills * 8 + (win ? 36 : 10) + this.wave * 8));
    this.emit({
      nonce: ++this.nonce,
      title,
      win,
      lines,
      coins,
      kills: p.kills,
      wave: this.wave,
    });
  }

  private updateCam(dt: number) {
    const p = this.player;
    if (!p) return;
    const focusX = p.alive ? p.x + Math.cos(p.aim) * 70 : p.x;
    const focusY = p.alive ? p.y + Math.sin(p.aim) * 36 : p.y;
    const idealX = focusX - this.cssW / 2;
    const idealY = focusY - this.cssH * 0.56;
    const cx = this.cam.x + this.cssW / 2;
    const cy = this.cam.y + this.cssH * 0.56;
    let tx = this.cam.x;
    let ty = this.cam.y;
    if (focusX < cx - 110 || focusX > cx + 110) tx = idealX;
    if (focusY < cy - 80 || focusY > cy + 90) ty = idealY;
    const k = 1 - Math.exp(-7 * dt);
    this.cam.x += (tx - this.cam.x) * k;
    this.cam.y += (ty - this.cam.y) * k;
    if (this.cssW >= this.map.width) this.cam.x = (this.map.width - this.cssW) / 2;
    else this.cam.x = clamp(this.cam.x, 0, this.map.width - this.cssW);
    if (this.cssH >= this.map.height) this.cam.y = (this.map.height - this.cssH) / 2;
    else this.cam.y = clamp(this.cam.y, -30, this.map.height - this.cssH);
  }

  private draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssW, this.cssH);
    this.drawSky();
    const shake = this.reduced ? 0 : this.trauma * this.trauma * this.bus.settings.shake;
    const ox = Math.sin(this.time * 53) * 14 * shake;
    const oy = Math.cos(this.time * 41) * 10 * shake;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.translate(-this.cam.x, -this.cam.y);
    this.drawDeco(false);
    this.drawSolids();
    this.drawZone();
    this.drawDecals();
    this.drawDrops();
    this.drawProjs();
    this.drawTurrets();
    if (this.phase === "menu") this.drawAttractSoldiers();
    else {
      for (const a of this.actors) this.drawActor(a);
    }
    this.drawBeams();
    this.drawParts();
    this.drawFloats();
    if (this.phase === "play" && this.player?.alive) this.drawCrosshair();
    ctx.restore();
    if (this.phase === "play" || this.phase === "pause" || this.phase === "results") this.drawHud();
    if (this.pain > 0 && !this.reduced) {
      const g = ctx.createRadialGradient(this.cssW / 2, this.cssH / 2, this.cssH * 0.3, this.cssW / 2, this.cssH / 2, this.cssH * 0.72);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, `rgba(180, 40, 30, ${this.pain * 0.45})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.cssW, this.cssH);
    }
  }

  private drawSky() {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, this.cssH);
    g.addColorStop(0, this.map.sky[0]);
    g.addColorStop(0.55, this.map.sky[1]);
    g.addColorStop(1, this.map.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.cssW, this.cssH);
    ctx.beginPath();
    ctx.fillStyle = this.map.id === "docks" ? "#f0a202" : "#fff6d8";
    ctx.arc(this.cssW * 0.8, this.cssH * 0.16, this.map.id === "docks" ? 16 : 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.map.far;
    ctx.beginPath();
    const parallax = this.cam.x * 0.3;
    ctx.moveTo(0, this.cssH);
    for (let x = 0; x <= this.cssW; x += 28) {
      const wx = x + parallax;
      const h = 50 + Math.sin(wx * 0.008) * 26 + Math.sin(wx * 0.0021) * 46;
      ctx.lineTo(x, this.cssH * 0.58 - h * 0.45);
    }
    ctx.lineTo(this.cssW, this.cssH);
    ctx.fill();
    ctx.fillStyle = this.map.hill;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, this.cssH);
    const p2 = this.cam.x * 0.55;
    for (let x = 0; x <= this.cssW; x += 24) {
      const wx = x + p2;
      const h = 30 + Math.sin(wx * 0.012) * 18;
      ctx.lineTo(x, this.cssH * 0.72 - h);
    }
    ctx.lineTo(this.cssW, this.cssH);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  private solidsToDraw() {
    return this.phase === "menu" || this.phase === "results" && this.solids.length === 0 ? this.map.solids : this.solids.length ? this.solids : this.map.solids;
  }

  private drawSolids() {
    const ctx = this.ctx;
    for (const s of this.solidsToDraw()) {
      if (s.dead) continue;
      const y = s.y;
      let top = "#6d5a43";
      let body = "#4e4032";
      if (s.kind === "ice") {
        top = "#d5e7f2";
        body = "#8eafc4";
      } else if (s.kind === "wood") {
        top = "#c4894a";
        body = "#8a5a2b";
      } else if (s.kind === "oneway") {
        top = "#d7deea";
        body = "#667084";
      } else if (s.kind === "move") {
        top = "#f0a202";
        body = "#3a4154";
      } else if (this.map.id === "canopy" && s.y >= this.map.ground - 2) {
        top = "#3f8f4e";
        body = "#5a4634";
      } else if (this.map.id === "quarry" && s.y >= this.map.ground - 2) {
        top = "#e0b56a";
        body = "#a87442";
      } else if (this.map.id === "docks") {
        top = "#3d465c";
        body = "#232838";
      } else if (this.map.id === "bunker" && s.kind === "solid") {
        top = "#9aa8b8";
        body = "#59697a";
      }
      ctx.fillStyle = body;
      ctx.fillRect(s.x, y, s.w, s.h);
      ctx.fillStyle = top;
      ctx.fillRect(s.x, y, s.w, Math.min(8, s.h));
      if (s.kind === "wood") {
        ctx.strokeStyle = "rgba(60,30,10,0.35)";
        ctx.beginPath();
        for (let yy = y + 14; yy < y + s.h; yy += 14) {
          ctx.moveTo(s.x, yy);
          ctx.lineTo(s.x + s.w, yy);
        }
        ctx.stroke();
      }
      if (s.kind === "ice") {
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.strokeRect(s.x + 4, y + 10, s.w - 8, 2);
      }
    }
  }

  private drawDeco(front: boolean) {
    void front;
    const ctx = this.ctx;
    for (const d of this.map.deco) {
      ctx.save();
      ctx.translate(d.x, d.y);
      if (d.k === "tree" || d.k === "palm") {
        ctx.fillStyle = "#5a3b28";
        ctx.fillRect(-6 * d.s, -70 * d.s, 12 * d.s, 70 * d.s);
        ctx.fillStyle = d.k === "palm" ? "#2f8f55" : "#1f6b3a";
        ctx.beginPath();
        ctx.arc(0, -78 * d.s, 28 * d.s, 0, Math.PI * 2);
        ctx.fill();
        if (d.k === "palm") {
          ctx.strokeStyle = "#217246";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, -70 * d.s);
          ctx.quadraticCurveTo(40, -90 * d.s, 54 * d.s, -60 * d.s);
          ctx.moveTo(0, -70 * d.s);
          ctx.quadraticCurveTo(-36, -96 * d.s, -50 * d.s, -64 * d.s);
          ctx.stroke();
        }
      } else if (d.k === "rock") {
        ctx.fillStyle = "#8d7b68";
        ctx.beginPath();
        ctx.ellipse(0, -10 * d.s, 22 * d.s, 12 * d.s, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.k === "tower" || d.k === "vent") {
        ctx.fillStyle = "#2c333f";
        ctx.fillRect(-14 * d.s, -90 * d.s, 28 * d.s, 90 * d.s);
        ctx.fillStyle = "#f0a202";
        ctx.fillRect(-16 * d.s, -96 * d.s, 32 * d.s, 8 * d.s);
      } else if (d.k === "lamp") {
        ctx.strokeStyle = "#d7deea";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -48 * d.s);
        ctx.stroke();
        ctx.fillStyle = this.map.id === "docks" ? "#2ec4b6" : "#f0a202";
        ctx.beginPath();
        ctx.arc(0, -54 * d.s, 6 * d.s, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.k === "crate") {
        ctx.fillStyle = "#a56b16";
        ctx.fillRect(-12, -24, 24, 24);
        ctx.strokeStyle = "#5c3a12";
        ctx.strokeRect(-12, -24, 24, 24);
      }
      ctx.restore();
    }
  }

  private drawZone() {
    if (!this.rules.koth && this.phase === "menu") return;
    if (this.cfg && this.cfg.mode !== "koth" && this.phase !== "menu") return;
    if (this.phase === "menu") return;
    if (!this.rules.koth) return;
    const z = this.map.hillZone;
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = `rgba(240, 162, 2, ${0.14 + Math.sin(this.time * 4) * 0.05})`;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = "#f0a202";
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.restore();
  }

  private drawDecals() {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(20,16,12,0.45)";
    for (const d of this.decals) {
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 3, 2, d.ang, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawDrops() {
    const ctx = this.ctx;
    for (const d of this.drops) {
      ctx.save();
      ctx.translate(d.x, d.y);
      if (d.kind === "crate") {
        const bob = Math.sin(this.time * 4) * 2;
        ctx.translate(0, bob);
        ctx.fillStyle = "#f0a202";
        ctx.fillRect(-12, -12, 24, 24);
        ctx.strokeStyle = "#1a1203";
        ctx.lineWidth = 2;
        ctx.strokeRect(-12, -12, 24, 24);
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(12, 0);
        ctx.moveTo(0, -12);
        ctx.lineTo(0, 12);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#eef2f8";
        ctx.fillRect(-10, -4, 20, 8);
        ctx.fillStyle = "#f0a202";
        ctx.fillRect(6, -3, 8, 6);
        ctx.fillStyle = "#10141c";
        ctx.font = "700 10px Outfit, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(weaponById(d.weapon).name, 0, -12);
      }
      ctx.restore();
    }
  }

  private drawProjs() {
    const ctx = this.ctx;
    for (const p of this.projs) {
      if (p.kind === "bullet") {
        ctx.strokeStyle = "#fff4d2";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      } else if (p.kind === "rocket") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = "#eef2f8";
        ctx.fillRect(-8, -3, 16, 6);
        ctx.fillStyle = "#ff5d4a";
        ctx.fillRect(-12, -2, 5, 4);
        ctx.restore();
      } else if (p.kind === "orb") {
        ctx.fillStyle = "#2ec4b6";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "flame") {
        ctx.fillStyle = Math.random() > 0.5 ? "#f0a202" : "#ff5d4a";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "nade" || p.kind === "mine") {
        ctx.fillStyle = p.kind === "mine" ? "#2ec4b6" : "#355066";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.armed ? "#ff5d4a" : "#eef2f8";
        ctx.stroke();
      }
    }
  }

  private drawBeams() {
    const ctx = this.ctx;
    for (const b of this.beams) {
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = clamp(b.life * 12, 0, 1);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(b.x1, b.y1);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  private drawTurrets() {
    const ctx = this.ctx;
    for (const t of this.turrets) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = "#2c3548";
      ctx.fillRect(-10, -8, 20, 14);
      ctx.rotate(t.aim);
      ctx.fillStyle = "#eef2f8";
      ctx.fillRect(0, -2, 16, 4);
      ctx.restore();
    }
  }

  private drawParts() {
    const ctx = this.ctx;
    for (const p of this.parts) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  private drawFloats() {
    const ctx = this.ctx;
    ctx.textAlign = "center";
    ctx.font = "700 13px Outfit, sans-serif";
    for (const t of this.texts) {
      ctx.globalAlpha = clamp(t.life * 1.6, 0, 1);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y - (0.7 - t.life) * 24);
    }
    ctx.globalAlpha = 1;
  }

  private drawAttractSoldiers() {
    const spots = this.map.spawns.slice(0, 4);
    const paints = [
      ["#e2a43a", "#a56b16", "#1b1e27"],
      ["#e25b4a", "#1a1e28", "#1b1e27"],
      ["#1aa89a", "#0c655d", "#e7fff9"],
      ["#3aa0c8", "#1a1e28", "#e7fff8"],
    ];
    spots.forEach((s, i) => {
      const h = 48;
      const fake = {
        x: s.x,
        y: s.y + Math.sin(this.attract * 2 + i) * 6,
        vx: 40,
        aim: Math.sin(this.attract + i) * 0.6,
        suit: paints[i]![0]!,
        suit2: paints[i]![1]!,
        visor: paints[i]![2]!,
        h,
        w: 28,
        jetting: Math.sin(this.attract * 3 + i) > 0.4,
        alive: true,
        flash: 0,
        walk: this.attract * 3,
        squash: 1,
        name: "",
        hp: 1,
        hpMax: 1,
        boss: false,
        invuln: 0,
        buffs: emptyBuff(),
        weapon: "ranger" as WeaponId,
        dual: false,
        team: i,
      };
      this.paintSoldier(fake, 1);
    });
  }

  private drawActor(a: Actor) {
    if (!a.alive) return;
    let alpha = 1;
    if (a.buffs.cloak > 0) alpha = a === this.player ? 0.45 : 0.12;
    if (a.invuln > 0 && Math.sin(this.time * 28) > 0.15) alpha *= 0.55;
    if (a.grapple) {
      const ctx = this.ctx;
      ctx.strokeStyle = "#d7deea";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 4);
      ctx.lineTo(a.grapple.x, a.grapple.y);
      ctx.stroke();
      ctx.fillStyle = "#f0a202";
      ctx.beginPath();
      ctx.arc(a.grapple.x, a.grapple.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    this.paintSoldier(a, alpha);
    if (a.boss) {
      const ctx = this.ctx;
      ctx.fillStyle = "#f0a202";
      ctx.font = "700 11px Outfit, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("COLOSSUS", a.x, a.y - a.h / 2 - 18);
    }
    if (a !== this.player && a.alive) {
      const ctx = this.ctx;
      const bw = 28;
      const t = clamp(a.hp / a.hpMax, 0, 1);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(a.x - bw / 2, a.y - a.h / 2 - 12, bw, 4);
      ctx.fillStyle = a.team === this.player.team && this.rules.teams ? "#3aa0c8" : "#ff5d4a";
      ctx.fillRect(a.x - bw / 2, a.y - a.h / 2 - 12, bw * t, 4);
      ctx.fillStyle = "#eef2f8";
      ctx.font = "700 10px Outfit, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(a.name, a.x, a.y - a.h / 2 - 18);
    }
  }

  private paintSoldier(
    a: {
      x: number;
      y: number;
      vx: number;
      aim: number;
      suit: string;
      suit2: string;
      visor: string;
      h: number;
      w: number;
      jetting: boolean;
      flash: number;
      walk: number;
      squash: number;
      weapon: WeaponId;
      dual: boolean;
    },
    alpha: number,
  ) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.globalAlpha = alpha;
    ctx.scale(a.squash, 1 / Math.max(0.7, a.squash));
    const s = a.h / 48;
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, a.h / 2 - 2, 12 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const leg = Math.sin(a.walk) * 4 * s;
    ctx.fillStyle = "#1c2230";
    ctx.fillRect(-7 * s, 6 * s, 5 * s, 14 * s + leg);
    ctx.fillRect(2 * s, 6 * s, 5 * s, 14 * s - leg);
    ctx.fillStyle = a.flash > 0 ? "#fff" : a.suit2;
    ctx.fillRect(-8 * s, -2 * s, 6 * s, 12 * s);
    ctx.fillRect(-6 * s, -6 * s, 5 * s, 14 * s);
    ctx.fillStyle = a.flash > 0 ? "#fff" : a.suit;
    round(ctx, -9 * s, -12 * s, 18 * s, 22 * s, 5 * s);
    ctx.fill();
    ctx.fillStyle = a.suit2;
    ctx.fillRect(-3 * s, -10 * s, 4 * s, 16 * s);
    ctx.fillStyle = a.flash > 0 ? "#fff" : a.visor;
    ctx.beginPath();
    ctx.arc(0, -18 * s, 9 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = a.suit;
    ctx.fillRect(-10 * s, -22 * s, 20 * s, 8 * s);
    if (a.jetting) {
      ctx.fillStyle = "#f0a202";
      ctx.beginPath();
      ctx.moveTo(-4 * s, 8 * s);
      ctx.lineTo(0, 8 * s + 10 + Math.random() * 8);
      ctx.lineTo(4 * s, 8 * s);
      ctx.fill();
      ctx.fillStyle = "#fff6d8";
      ctx.beginPath();
      ctx.moveTo(-2 * s, 8 * s);
      ctx.lineTo(0, 14 * s);
      ctx.lineTo(2 * s, 8 * s);
      ctx.fill();
    }
    ctx.translate(2 * s, -2 * s);
    ctx.rotate(a.aim);
    ctx.fillStyle = "#d7deea";
    ctx.fillRect(0, -3 * s, 22 * s, 5 * s);
    if (a.weapon === "boom" || a.weapon === "longshot") ctx.fillRect(0, -4 * s, 28 * s, 7 * s);
    if (a.weapon === "scatter") ctx.fillRect(8 * s, -5 * s, 10 * s, 8 * s);
    ctx.fillStyle = "#2a3142";
    ctx.fillRect(16 * s, -2 * s, 6 * s, 3 * s);
    if (a.dual) {
      ctx.fillStyle = "#d7deea";
      ctx.fillRect(0, 3 * s, 18 * s, 4 * s);
    }
    ctx.restore();
  }

  private drawCrosshair() {
    const p = this.player;
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(p.aimX, p.aimY);
    ctx.strokeStyle = "#f0a202";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.moveTo(-12, 0);
    ctx.lineTo(-5, 0);
    ctx.moveTo(5, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(0, -12);
    ctx.lineTo(0, -5);
    ctx.moveTo(0, 5);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.restore();
  }

  private drawHud() {
    const ctx = this.ctx;
    const p = this.player;
    if (!p) return;
    const pad = 14;
    this.bar(pad, pad, 180, 10, p.hp / p.hpMax, "#ff5d4a");
    this.bar(pad, pad + 14, 180, 7, p.armor / Math.max(1, p.armorMax), "#f0a202");
    this.bar(pad, pad + 26, 180, 7, p.fuel / p.fuelMax, "#2ec4b6");
    ctx.fillStyle = "#eef2f8";
    ctx.font = "700 12px Outfit, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("HP", pad + 186, pad + 6);
    ctx.fillText("ARMOR", pad + 186, pad + 18);
    ctx.fillText("FUEL", pad + 186, pad + 30);
    const gun = weaponById(p.weapon);
    const knife = this.rules.gun && p.gunStep >= LADDER.length;
    ctx.font = '20px "Russo One", sans-serif';
    ctx.fillText(knife ? "CUTTER" : gun.name.toUpperCase(), pad, pad + 62);
    ctx.font = "700 22px Outfit, sans-serif";
    const mag = this.rules.infiniteAmmo ? "∞" : p.reload > 0 ? "REL" : `${p.mag}`;
    ctx.fillText(mag, pad, pad + 88);
    ctx.font = "700 12px Outfit, sans-serif";
    ctx.fillStyle = "#93a0b5";
    const bits = [
      `GREN ${p.grenades}`,
      `MINE ${p.mines}`,
      p.dual ? "DUAL" : "",
      p.buffs.dmg > 0 ? "DMG" : "",
      p.buffs.cloak > 0 ? "CLOAK" : "",
      p.buffs.fuelInf > 0 ? "BURN" : "",
      p.buffs.speed > 0 ? "HASTE" : "",
    ].filter(Boolean);
    ctx.fillText(bits.join("   "), pad, pad + 108);
    if (p.gadgetCd > 0) {
      ctx.fillText(`GADGET ${p.gadgetCd.toFixed(1)}s`, pad, pad + 126);
    } else ctx.fillText("GADGET READY", pad, pad + 126);
    if (!p.alive && this.rules.respawn) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#eef2f8";
      ctx.font = '28px "Russo One", sans-serif';
      ctx.fillText(`RESPAWN ${Math.max(0, p.respawn).toFixed(1)}`, this.cssW / 2, this.cssH / 2);
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#eef2f8";
    ctx.font = '18px "Russo One", sans-serif';
    let objective = "";
    if (this.rules.survival) objective = `WAVE ${Math.max(1, this.wave)}`;
    else if (this.rules.training) objective = `HITS ${p.hits}`;
    else if (this.rules.koth) objective = `ZONE ${Math.floor(p.hill)} / 100`;
    else if (this.rules.gun) objective = `STEP ${Math.min(p.gunStep + 1, LADDER.length + 1)} / ${LADDER.length + 1}`;
    else if (this.rules.teams) {
      const ally = this.actors.filter((a) => a.team === 0).reduce((s, a) => s + a.kills, 0);
      const foe = this.actors.filter((a) => a.team !== 0).reduce((s, a) => s + a.kills, 0);
      objective = `${ally}  —  ${foe}`;
    } else objective = `${p.kills} / ${this.rules.killLimit} KILLS`;
    ctx.fillText(objective, this.cssW / 2, 28);
    if (this.timeLeft >= 0) {
      const t = Math.ceil(this.timeLeft);
      const m = Math.floor(t / 60);
      const s = t % 60;
      ctx.font = "700 13px Outfit, sans-serif";
      ctx.fillStyle = "#93a0b5";
      ctx.fillText(`${m}:${s.toString().padStart(2, "0")}`, this.cssW / 2, 48);
    }
    ctx.textAlign = "left";
    ctx.font = "700 12px Outfit, sans-serif";
    this.feed.forEach((f, i) => {
      ctx.globalAlpha = clamp(f.life, 0, 1);
      ctx.fillStyle = "#eef2f8";
      ctx.fillText(f.text, this.cssW / 2 - 70, 68 + i * 16);
    });
    ctx.globalAlpha = 1;
    if (this.banner && this.banner.life > 0) {
      ctx.textAlign = "center";
      ctx.globalAlpha = clamp(this.banner.life, 0, 1);
      ctx.fillStyle = "#f0a202";
      ctx.font = '26px "Russo One", sans-serif';
      ctx.fillText(this.banner.text, this.cssW / 2, this.cssH * 0.28);
      ctx.fillStyle = "#eef2f8";
      ctx.font = "700 13px Outfit, sans-serif";
      ctx.fillText(this.banner.sub, this.cssW / 2, this.cssH * 0.28 + 22);
      ctx.globalAlpha = 1;
    }
    if (this.hintT > 0 && this.phase === "play" && this.cssW > 780) {
      ctx.globalAlpha = clamp(this.hintT, 0, 1);
      ctx.textAlign = "center";
      ctx.fillStyle = "#eef2f8";
      ctx.font = "600 13px Outfit, sans-serif";
      ctx.fillText("A D move   ·   W / Space jet   ·   mouse aim   ·   click fire   ·   F melee   ·   G grenade   ·   Q gadget", this.cssW / 2, this.cssH - 18);
      ctx.globalAlpha = 1;
    }
    this.drawMinimap();
    if (this.held.has("Tab") && this.phase === "play") this.drawBoard();
    const near = this.drops.find((d) => d.kind === "weapon" && this.player && hypot(d.x - this.player.x, d.y - this.player.y) < 48);
    if (near && this.phase === "play") {
      ctx.textAlign = "center";
      ctx.fillStyle = "#f0a202";
      ctx.font = "700 13px Outfit, sans-serif";
      ctx.fillText(`E  pick up ${weaponById(near.weapon).name}`, this.cssW / 2, this.cssH - 40);
    }
  }

  private bar(x: number, y: number, w: number, h: number, t: number, color: string) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(10,12,18,0.55)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * clamp(t, 0, 1), h);
  }

  private drawMinimap() {
    const ctx = this.ctx;
    const mw = 148;
    const mh = 52;
    const x = this.cssW - mw - 14;
    const y = 58;
    ctx.fillStyle = "rgba(16,20,28,0.72)";
    ctx.fillRect(x, y, mw, mh);
    ctx.strokeStyle = "#313b50";
    ctx.strokeRect(x, y, mw, mh);
    const sx = mw / this.map.width;
    const sy = mh / this.map.height;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (const s of this.solidsToDraw()) {
      if (s.dead || s.h > 200) continue;
      ctx.fillRect(x + s.x * sx, y + s.y * sy, Math.max(2, s.w * sx), Math.max(2, s.h * sy));
    }
    for (const a of this.actors) {
      if (!a.alive) continue;
      ctx.fillStyle = a === this.player ? "#f0a202" : this.rules.teams && a.team === 0 ? "#3aa0c8" : "#ff5d4a";
      ctx.fillRect(x + a.x * sx - 1.5, y + a.y * sy - 1.5, 3, 3);
    }
  }

  private drawBoard() {
    const ctx = this.ctx;
    const rows = [...this.actors].sort((a, b) => b.kills - a.kills);
    const w = 280;
    const h = 36 + rows.length * 20;
    const x = this.cssW / 2 - w / 2;
    const y = 80;
    ctx.fillStyle = "rgba(16,20,28,0.88)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#313b50";
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "#93a0b5";
    ctx.font = "700 11px Outfit, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("PILOT", x + 12, y + 18);
    ctx.textAlign = "right";
    ctx.fillText("K / D", x + w - 12, y + 18);
    rows.forEach((a, i) => {
      ctx.textAlign = "left";
      ctx.fillStyle = a === this.player ? "#f0a202" : "#eef2f8";
      ctx.font = "700 13px Outfit, sans-serif";
      ctx.fillText(a.name, x + 12, y + 40 + i * 20);
      ctx.textAlign = "right";
      ctx.fillText(`${a.kills} / ${a.deaths}`, x + w - 12, y + 40 + i * 20);
    });
  }
}

function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
