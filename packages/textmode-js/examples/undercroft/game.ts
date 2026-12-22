// Undercroft rules: the player, wanderers, turns, combat, gold, stairs and what the hero has seen
import { BRAZIER, DIRS, DOOR, STAIR, WALL, distances, generateFloor, idx, inside, tileAt, walkable, type Floor, type MonsterKind, type Point } from './dungeon.ts';
import { shadowcast } from './fov.ts';

export interface Monster extends Point {
  kind: MonsterKind;
  hp: number;
  /** Turns left that it remembers the hero (0 = wandering). */
  alert: number;
}
export type GameEvent =
  | { type: 'hit'; x: number; y: number; hurt: boolean }
  | { type: 'gold'; x: number; y: number }
  | { type: 'slay'; x: number; y: number }
  | { type: 'descend' }
  | { type: 'death' };

export interface Game {
  seed: number;
  depth: number;
  floor: Floor;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  gold: number;
  kills: number;
  turn: number;
  /** Turns spent on this floor. */
  floorTurns: number;
  dead: boolean;
  seen: Uint8Array;
  vis: Uint8Array;
  monsters: Monster[];
  goldAt: Map<number, number>;
  /** Newest last; only the last LOG_KEEP are kept. */
  log: string[];
  /** Events since the last `drain`, for the renderer's flashes. */
  events: GameEvent[];
  /** A wanderer came into view or hurt the hero this turn: a walk should stop. */
  alarm: boolean;
  rand: () => number;
}

export const SIGHT = 11;
const LOG_KEEP = 6;
const EVENT_KEEP = 24;
export const MONSTERS: Record<MonsterKind, { name: string; hp: number; hit: [number, number]; every: number; verb: string }> = {
  r: { name: 'rat', hp: 2, hit: [1, 1], every: 1, verb: 'bites' },
  g: { name: 'ghoul', hp: 5, hit: [1, 3], every: 2, verb: 'claws' },
  s: { name: 'slime', hp: 4, hit: [1, 2], every: 2, verb: 'splashes' },
};

const roll = (g: Game, lo: number, hi: number): number => lo + Math.floor(g.rand() * (hi - lo + 1));
export const say = (g: Game, text: string): void => {
  g.log.push(text);
  if (g.log.length > LOG_KEEP) g.log.shift();
};
const emit = (g: Game, e: GameEvent): void => void (g.events.length < EVENT_KEEP && g.events.push(e));

export function monsterAt(g: Game, x: number, y: number): Monster | undefined {
  return g.monsters.find((m) => m.x === x && m.y === y);
}

/** A closed door blocks sight; it stands open while anyone is in it. */
export function opaque(g: Game, x: number, y: number): boolean {
  const t = tileAt(g.floor, x, y);
  return t === WALL || t === BRAZIER || (t === DOOR && !(g.x === x && g.y === y) && !monsterAt(g, x, y));
}

export function look(g: Game): void {
  g.vis.fill(0);
  shadowcast(g.x, g.y, SIGHT, (x, y) => !inside(g.floor, x, y) || opaque(g, x, y), (x, y) => {
    if (!inside(g.floor, x, y)) return;
    g.vis[idx(g.floor, x, y)] = 1;
    g.seen[idx(g.floor, x, y)] = 1;
  });
}

function enterFloor(g: Game, depth: number): void {
  g.depth = depth;
  g.floor = generateFloor(g.seed, 72, 44, depth);
  g.x = g.floor.start.x;
  g.y = g.floor.start.y;
  g.seen = new Uint8Array(g.floor.w * g.floor.h);
  g.vis = new Uint8Array(g.floor.w * g.floor.h);
  g.floorTurns = 0;
  g.goldAt = new Map(g.floor.gold.map((p) => [idx(g.floor, p.x, p.y), p.amount]));
  g.monsters = g.floor.wanderers.map((w) => ({ x: w.x, y: w.y, kind: w.kind, hp: MONSTERS[w.kind].hp + Math.floor((depth - 1) / 2), alert: 0 }));
  look(g);
}

export function newGame(seed: number, rand: () => number): Game {
  const g = { seed, rand, hp: 12, maxHp: 12, gold: 0, kills: 0, turn: 0, dead: false, log: [], events: [], alarm: false } as unknown as Game;
  enterFloor(g, 1);
  say(g, 'Cold air. A stair waits below.');
  return g;
}

export const score = (g: Game): number => g.gold * 10 + g.depth * 100 + g.kills * 5;

/** Takes the events the renderer has not shown yet. */
export function drain(g: Game): GameEvent[] {
  return g.events.splice(0);
}

function hurt(g: Game, m: Monster): void {
  const spec = MONSTERS[m.kind];
  if (g.rand() < 0.3) return say(g, `The ${spec.name} misses.`);
  const dmg = roll(g, spec.hit[0], spec.hit[1] + Math.floor((g.depth - 1) / 3));
  g.hp -= dmg;
  g.alarm = true;
  emit(g, { type: 'hit', x: g.x, y: g.y, hurt: true });
  say(g, `The ${spec.name} ${spec.verb} you.`);
  if (g.hp <= 0) {
    g.hp = 0;
    g.dead = true;
    say(g, 'The torch gutters out.');
    emit(g, { type: 'death' });
  }
}

/** Where a wanderer steps: toward the hero when it has noticed them, otherwise a lazy shuffle. */
function wander(g: Game, m: Monster, toHero: Int16Array): void {
  const here = idx(g.floor, m.x, m.y);
  let best: Point | null = null;
  if (m.alert > 0 && toHero[here]! >= 0) {
    let bestD = toHero[here]!;
    for (const d of DIRS) {
      const nx = m.x + d.x;
      const ny = m.y + d.y;
      const dd = inside(g.floor, nx, ny) ? toHero[idx(g.floor, nx, ny)]! : -1;
      if (dd >= 0 && dd < bestD && !monsterAt(g, nx, ny) && !(nx === g.x && ny === g.y)) {
        bestD = dd;
        best = { x: nx, y: ny };
      }
    }
  } else if (g.rand() < 0.5) {
    const d = DIRS[roll(g, 0, 3)]!;
    const nx = m.x + d.x;
    const ny = m.y + d.y;
    if (walkable(tileAt(g.floor, nx, ny)) && !monsterAt(g, nx, ny) && !(nx === g.x && ny === g.y)) best = { x: nx, y: ny };
  }
  if (best) {
    m.x = best.x;
    m.y = best.y;
  }
}

/** The wanderers' half of a turn. */
function monstersAct(g: Game): void {
  const toHero = distances(g.floor, { x: g.x, y: g.y });
  for (const m of [...g.monsters]) {
    const spec = MONSTERS[m.kind];
    const near = Math.abs(m.x - g.x) + Math.abs(m.y - g.y);
    if (g.vis[idx(g.floor, m.x, m.y)] && near <= SIGHT) m.alert = 8;
    else if (m.alert > 0) m.alert--;
    if ((g.turn + m.x) % spec.every !== 0) continue;
    if (near === 1) hurt(g, m);
    else wander(g, m, toHero);
    if (g.dead) return;
  }
}

/** One turn passes: wanderers act, the torch and the hero's wounds settle, the view updates. */
function endTurn(g: Game): void {
  g.turn++;
  g.floorTurns++;
  const before = new Set(g.monsters.filter((m) => g.vis[idx(g.floor, m.x, m.y)]));
  monstersAct(g);
  if (!g.dead && g.turn % 12 === 0 && g.hp < g.maxHp) g.hp++;
  look(g);
  if (g.monsters.some((m) => g.vis[idx(g.floor, m.x, m.y)] && !before.has(m))) {
    g.alarm = true;
    const m = g.monsters.find((o) => g.vis[idx(g.floor, o.x, o.y)] && !before.has(o))!;
    say(g, `A ${MONSTERS[m.kind].name} stirs in the dark.`);
  }
}

/** Steps (or strikes) one cell. Returns false when nothing happened (a wall, or the hero is dead). */
export function step(g: Game, dx: number, dy: number): boolean {
  if (g.dead) return false;
  g.alarm = false;
  const nx = g.x + dx;
  const ny = g.y + dy;
  const m = monsterAt(g, nx, ny);
  if (m) {
    const spec = MONSTERS[m.kind];
    const dmg = roll(g, 1, 2);
    m.hp -= dmg;
    m.alert = 8;
    emit(g, { type: 'hit', x: m.x, y: m.y, hurt: false });
    if (m.hp <= 0) {
      g.monsters.splice(g.monsters.indexOf(m), 1);
      g.kills++;
      emit(g, { type: 'slay', x: m.x, y: m.y });
      say(g, `You slay the ${spec.name}.`);
    } else say(g, `You strike the ${spec.name}.`);
    endTurn(g);
    return true;
  }
  if (!walkable(tileAt(g.floor, nx, ny))) return false;
  g.x = nx;
  g.y = ny;
  const key = idx(g.floor, nx, ny);
  const pile = g.goldAt.get(key);
  if (pile) {
    g.gold += pile;
    g.goldAt.delete(key);
    emit(g, { type: 'gold', x: nx, y: ny });
    say(g, `You pocket ${pile} gold.`);
  }
  endTurn(g);
  if (!g.dead && tileAt(g.floor, g.x, g.y) === STAIR) descend(g);
  return true;
}

export function wait(g: Game): boolean {
  if (g.dead) return false;
  g.alarm = false;
  endTurn(g);
  return true;
}

/** Takes the stair down to a new floor. */
export function descend(g: Game): void {
  enterFloor(g, g.depth + 1);
  g.hp = Math.min(g.maxHp, g.hp + 3);
  emit(g, { type: 'descend' });
  say(g, 'You descend. The air tastes of rust.');
}

/** A fresh run on the first floor of a new seed. */
export function restart(g: Game, seed: number): void {
  Object.assign(g, { seed, hp: g.maxHp, gold: 0, kills: 0, turn: 0, dead: false, log: [], events: [], alarm: false });
  enterFloor(g, 1);
  say(g, 'You descend again.');
}
