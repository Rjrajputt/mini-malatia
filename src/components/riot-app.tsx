import { useEffect, useRef, useState, type ReactNode } from "react";
import { audio } from "@/game/audio";
import {
  CLASSES,
  DIFFS,
  MODES,
  PAINTS,
  WEAPONS,
  loadSave,
  writeSave,
  type ClassId,
  type DiffId,
  type MapId,
  type ModeId,
  type PaintId,
  type Save,
  type WeaponId,
} from "@/game/content";
import { Game, createBus, type Bus, type Phase, type Snapshot } from "@/game/engine";
import { Backpack, Bomb, Crosshair, Crown, Flame, RotateCcw, Shield, Swords, Target, Timer, Users, Zap } from "lucide-react";

const MAPS: { id: MapId; name: string; blurb: string }[] = [
  { id: "canopy", name: "Canopy Outpost", blurb: "Jungle nests and smashable crates." },
  { id: "quarry", name: "Dust Quarry", blurb: "Stepped canyon and a sniper shelf." },
  { id: "bunker", name: "Frost Bunker", blurb: "Ice floors. Slide, then correct." },
  { id: "docks", name: "Neon Docks", blurb: "A ferry platform that never sits still." },
];

const MODE_ICON = {
  dm: Swords,
  team: Users,
  survival: Flame,
  koth: Crown,
  gun: Target,
  training: Crosshair,
} as const;

export function RiotApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const busRef = useRef<Bus | null>(null);
  if (!busRef.current) busRef.current = createBus();
  const gameRef = useRef<Game | null>(null);
  const applied = useRef(0);
  const [phase, setPhase] = useState<Phase>("menu");
  const [result, setResult] = useState<Snapshot["result"]>(null);
  const [save, setSave] = useState<Save | null>(null);
  const [mode, setMode] = useState<ModeId>("dm");
  const [map, setMap] = useState<MapId>("canopy");
  const [classId, setClassId] = useState<ClassId>("striker");
  const [weapon, setWeapon] = useState<WeaponId>("ranger");
  const [bots, setBots] = useState(4);
  const [diff, setDiff] = useState<DiffId>("normal");
  const [touchUi, setTouchUi] = useState(false);

  useEffect(() => {
    const loaded = loadSave();
    setSave(loaded);
    busRef.current!.settings = { shake: loaded.shake, sfx: loaded.sfx, music: loaded.music };
    const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 900;
    setTouchUi(coarse);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const bus = busRef.current;
    if (!canvas || !bus) return;
    const game = new Game(canvas, bus, {
      onSnapshot: (snap) => {
        setPhase(snap.phase);
        if (snap.result && snap.result.nonce !== applied.current) {
          applied.current = snap.result.nonce;
          setResult(snap.result);
          setSave((prev) => {
            const base = prev ?? loadSave();
            const next: Save = {
              ...base,
              coins: base.coins + snap.result!.coins,
              kills: base.kills + snap.result!.kills,
              wins: base.wins + (snap.result!.win ? 1 : 0),
              bestWave: Math.max(base.bestWave, snap.result!.wave),
            };
            writeSave(next);
            return next;
          });
        }
      },
    });
    gameRef.current = game;
    return () => {
      game.destroy();
      gameRef.current = null;
    };
  }, []);

  function patch(partial: Partial<Save>) {
    setSave((prev) => {
      const base = prev ?? loadSave();
      const next = { ...base, ...partial };
      writeSave(next);
      if (busRef.current) {
        busRef.current.settings = { shake: next.shake, sfx: next.sfx, music: next.music };
      }
      return next;
    });
  }

  function buy(id: PaintId, cost: number) {
    setSave((prev) => {
      const base = prev ?? loadSave();
      if (base.unlocked.includes(id)) {
        const next = { ...base, paint: id };
        writeSave(next);
        return next;
      }
      if (base.coins < cost) return base;
      const next = { ...base, coins: base.coins - cost, unlocked: [...base.unlocked, id], paint: id };
      writeSave(next);
      return next;
    });
  }

  function start() {
    audio.unlock();
    const paint = save?.paint ?? "amber";
    gameRef.current?.begin({ mode, map, classId, weapon, bots, diff, paint });
  }

  const showBots = mode === "dm" || mode === "koth" || mode === "gun";
  const career = save;

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-bg text-fg">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" aria-label="Jetpack Riot battlefield" />

      {phase === "menu" && (
        <section className="absolute inset-y-0 left-0 z-10 flex w-full flex-col overflow-y-auto border-border bg-bg/95 p-4 md:w-[27rem] md:border-r md:p-6">
          <header className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-accent uppercase">Arena shooter</p>
              <h1 className="font-display text-4xl leading-none text-primary">Jetpack Riot</h1>
            </div>
            <p className="text-right text-sm text-muted">
              <span className="block font-display text-xl text-fg">{career ? career.coins : "—"}</span>
              coins
            </p>
          </header>
          <p className="mb-4 max-w-sm text-sm leading-relaxed text-muted">
            Side-view jetpack brawls. Loot crates, streak rewards, and four pilot classes. Original soldiers, no waiting on a lobby.
          </p>
          <button
            type="button"
            onClick={start}
            className="mb-4 flex h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-4 font-display text-lg text-primary-fg"
          >
            Start Match
          </button>

          {career && (
            <p className="mb-4 text-xs text-muted">
              Career kills {career.kills} · Wins {career.wins} · Best wave {career.bestWave}
            </p>
          )}

          <Field label="Mode">
            <div className="grid grid-cols-2 gap-2">
              {MODES.map((m) => {
                const Icon = MODE_ICON[m.id];
                const on = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`rounded-xl border px-3 py-2 text-left ${on ? "border-primary bg-surface-2" : "border-border bg-surface"}`}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <Icon className="size-4 text-primary" aria-hidden />
                      {m.name}
                    </span>
                    <span className="mt-1 block text-xs leading-snug text-muted">{m.blurb}</span>
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Map">
            <div className="grid grid-cols-2 gap-2">
              {MAPS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMap(m.id);
                    gameRef.current?.preview(m.id);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left ${map === m.id ? "border-primary bg-surface-2" : "border-border bg-surface"}`}
                >
                  <span className="block text-sm font-semibold">{m.name}</span>
                  <span className="mt-1 block text-xs leading-snug text-muted">{m.blurb}</span>
                </button>
              ))}
            </div>
          </Field>

          <Field label="Class">
            <div className="grid gap-2">
              {CLASSES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setClassId(c.id)}
                  className={`rounded-xl border px-3 py-2 text-left ${classId === c.id ? "border-primary bg-surface-2" : "border-border bg-surface"}`}
                >
                  <span className="flex items-center justify-between text-sm font-semibold">
                    {c.name}
                    <span className="text-xs font-medium text-accent">{c.gadget}</span>
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    {c.blurb} {c.hp} hp · {c.grenades} grenades · {c.mines} mines
                  </span>
                </button>
              ))}
            </div>
          </Field>

          {mode !== "gun" && (
            <Field label="Primary">
              <div className="grid gap-2">
                {WEAPONS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWeapon(w.id)}
                    className={`rounded-xl border px-3 py-2 text-left ${weapon === w.id ? "border-primary bg-surface-2" : "border-border bg-surface"}`}
                  >
                    <span className="text-sm font-semibold">{w.name}</span>
                    <span className="mt-1 block text-xs text-muted">
                      {w.blurb} {w.dmg} dmg · {w.rpm} rpm · {w.mag} mag{w.dual ? " · dual V" : ""}
                    </span>
                  </button>
                ))}
              </div>
            </Field>
          )}

          {showBots && (
            <Field label={`Opponents · ${bots}`}>
              <input
                type="range"
                min={1}
                max={5}
                value={bots}
                onChange={(e) => setBots(Number(e.target.value))}
                aria-label="Opponent count"
              />
            </Field>
          )}

          {mode !== "training" && (
            <Field label="Difficulty">
              <div className="grid grid-cols-3 gap-2">
                {DIFFS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDiff(d.id)}
                    className={`rounded-xl border px-2 py-2 text-sm font-semibold ${diff === d.id ? "border-primary bg-surface-2" : "border-border bg-surface"}`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </Field>
          )}

          <Field label="Suit paint">
            <div className="grid grid-cols-2 gap-2">
              {PAINTS.map((p) => {
                const owned = career?.unlocked.includes(p.id) ?? p.cost === 0;
                const on = (career?.paint ?? "amber") === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => buy(p.id, p.cost)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left ${on ? "border-primary bg-surface-2" : "border-border bg-surface"}`}
                  >
                    <span className="size-8 shrink-0 rounded-full border border-border" style={{ background: p.suit }} />
                    <span>
                      <span className="block text-sm font-semibold">{p.name}</span>
                      <span className="block text-xs text-muted">{owned ? (on ? "Equipped" : "Owned") : `${p.cost} coins`}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Feel">
            <label className="mb-2 block text-xs text-muted">
              Screen shake
              <input
                className="mt-1 w-full"
                type="range"
                min={0}
                max={100}
                value={Math.round((career?.shake ?? 0.7) * 100)}
                onChange={(e) => patch({ shake: Number(e.target.value) / 100 })}
              />
            </label>
            <label className="mb-2 block text-xs text-muted">
              Effects
              <input
                className="mt-1 w-full"
                type="range"
                min={0}
                max={100}
                value={Math.round((career?.sfx ?? 0.8) * 100)}
                onChange={(e) => patch({ sfx: Number(e.target.value) / 100 })}
              />
            </label>
            <label className="block text-xs text-muted">
              Music
              <input
                className="mt-1 w-full"
                type="range"
                min={0}
                max={100}
                value={Math.round((career?.music ?? 0.28) * 100)}
                onChange={(e) => patch({ music: Number(e.target.value) / 100 })}
              />
            </label>
          </Field>

          <details className="mb-6 rounded-xl border border-border bg-surface px-3 py-2">
            <summary className="cursor-pointer text-sm font-semibold">Controls</summary>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-muted">
              <li>A / D or arrows move. W, Up, or Space is the jetpack. S drops fast and falls through thin platforms.</li>
              <li>Mouse aims and fires. F melee, G grenade, C mine, Q class gadget, V dual-wield, R reload, E pickup, Tab scoreboard, Esc pause.</li>
              <li>Scout dashes, Striker grapples, Vanguard bashes, Sapper drops a turret. Crates buff you. Kill streaks refill fuel, then damage, then health.</li>
              <li>Rockets and grenades splash — including you. Headshots count on the Magnum, Ranger, and Longshot.</li>
            </ul>
          </details>
        </section>
      )}

      {phase === "pause" && (
        <Overlay title="Paused" subtitle="The yard holds still.">
          <button type="button" className="h-12 rounded-xl bg-primary font-display text-primary-fg" onClick={() => gameRef.current?.togglePause()}>
            Resume
          </button>
          <button type="button" className="h-12 rounded-xl border border-border bg-surface-2 font-semibold" onClick={() => gameRef.current?.restart()}>
            Restart
          </button>
          <button type="button" className="h-12 rounded-xl border border-border bg-surface font-semibold" onClick={() => gameRef.current?.toMenu()}>
            Menu
          </button>
        </Overlay>
      )}

      {phase === "results" && result && (
        <Overlay title={result.title} subtitle={result.win ? "The crate crew owes you a drink." : "Walk it off. The jetpack still works."}>
          <ul className="mb-2 space-y-1 text-sm text-muted">
            {result.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mb-3 font-display text-lg text-primary">+{result.coins} coins</p>
          <button type="button" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-display text-primary-fg" onClick={start}>
            <RotateCcw className="size-4" aria-hidden />
            Start Match
          </button>
          <button type="button" className="h-12 rounded-xl border border-border bg-surface font-semibold" onClick={() => gameRef.current?.toMenu()}>
            Menu
          </button>
        </Overlay>
      )}

      {phase === "play" && (
        <button
          type="button"
          onClick={() => gameRef.current?.togglePause()}
          className="absolute top-3 right-3 z-20 h-11 rounded-xl border border-border bg-bg/80 px-3 text-sm font-semibold"
        >
          Pause
        </button>
      )}

      {phase === "play" && touchUi && busRef.current && <TouchHud bus={busRef.current} />}
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="mb-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">{label}</h2>
      {children}
    </div>
  );
}

function Overlay({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-bg/50 p-4">
      <div className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-display text-3xl text-primary">{title}</h2>
        <p className="text-sm text-muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

function TouchHud({ bus }: { bus: Bus }) {
  return (
    <div className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 px-3">
      <Stick
        label="Move"
        onChange={(x, y, on) => {
          bus.stickX = on ? x : 0;
          bus.stickY = on ? y : 0;
          bus.left = on && x < -0.28;
          bus.right = on && x > 0.28;
          bus.jet = on && y < -0.38;
        }}
      />
      <div className="pointer-events-auto mb-2 grid grid-cols-4 gap-2">
        <Tap label="Jet" onDown={() => (bus.jet = true)} onUp={() => (bus.jet = false)} icon={<Zap className="size-4" />} />
        <Tap label="Fire" onDown={() => (bus.fire = true)} onUp={() => (bus.fire = false)} icon={<Crosshair className="size-4" />} />
        <Tap label="Nade" onDown={() => (bus.grenade = true)} icon={<Bomb className="size-4" />} />
        <Tap label="Mine" onDown={() => (bus.mine = true)} icon={<Shield className="size-4" />} />
        <Tap label="Hit" onDown={() => (bus.melee = true)} icon={<Swords className="size-4" />} />
        <Tap label="Gear" onDown={() => (bus.gadget = true)} icon={<Zap className="size-4" />} />
        <Tap label="Reload" onDown={() => (bus.reload = true)} icon={<Timer className="size-4" />} />
        <Tap label="Loot" onDown={() => (bus.pickup = true)} icon={<Backpack className="size-4" />} />
      </div>
      <Stick
        label="Aim"
        onChange={(x, y, on) => {
          bus.aimOn = on;
          bus.aimX = x;
          bus.aimY = y;
          bus.pointerAimed = on || bus.pointerAimed;
        }}
      />
    </div>
  );
}

function Tap({
  label,
  onDown,
  onUp,
  icon,
}: {
  label: string;
  onDown: () => void;
  onUp?: () => void;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-12 w-12 flex-col items-center justify-center rounded-xl border border-border bg-surface/90 text-[10px] font-semibold text-fg"
      onPointerDown={(e) => {
        e.stopPropagation();
        onDown();
      }}
      onPointerUp={() => onUp?.()}
      onPointerCancel={() => onUp?.()}
    >
      {icon}
      {label}
    </button>
  );
}

function Stick({ label, onChange }: { label: string; onChange: (x: number, y: number, on: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pid = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function apply(clientX: number, clientY: number) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    let x = (clientX - r.left - r.width / 2) / (r.width / 2);
    let y = (clientY - r.top - r.height / 2) / (r.height / 2);
    const m = Math.hypot(x, y) || 1;
    if (m > 1) {
      x /= m;
      y /= m;
    }
    setKnob({ x, y });
    onChange(x, y, true);
  }

  return (
    <div
      ref={ref}
      role="slider"
      aria-label={label}
      aria-valuemin={-1}
      aria-valuemax={1}
      aria-valuenow={Math.round(knob.x * 10) / 10}
      className="pointer-events-auto relative mb-2 h-28 w-28 touch-none rounded-full border border-border bg-surface/80"
      onPointerDown={(e) => {
        pid.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        apply(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pid.current === e.pointerId) apply(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pid.current !== e.pointerId) return;
        pid.current = null;
        setKnob({ x: 0, y: 0 });
        onChange(0, 0, false);
      }}
    >
      <span
        className="absolute top-1/2 left-1/2 size-12 rounded-full bg-primary"
        style={{ transform: `translate(calc(-50% + ${knob.x * 32}px), calc(-50% + ${knob.y * 32}px))` }}
      />
    </div>
  );
}
