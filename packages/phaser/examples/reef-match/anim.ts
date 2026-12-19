// Plays the model's turn events on the tiles: swaps, clears, merges, falls and refills, sequenced with Timelines
import * as Phaser from 'phaser';
import { type Board, W } from './board.ts';
import { CHAIN_COLOR, CREATURE, TILE } from './consts.ts';
import type { Fx } from './fx.ts';
import { type Tile, type TilePool, cellX, cellY, setKind } from './tiles.ts';
import type { Step, Turn } from './turn.ts';

/** What the animator needs from the world scene; it never decides a rule. */
export interface Host {
  scene: Phaser.Scene;
  grid: (Tile | null)[];
  pool: TilePool;
  fx: Fx;
  board: () => Board;
  live: Set<Phaser.Time.Timeline>;
  breakSand: (i: number) => void;
  preview: boolean;
}

type Events = Phaser.Types.Time.TimelineEventConfig[];

/** Runs `events` as a Timeline, calls `done` when it completes, and frees it. */
function seq(h: Host, events: Events, done: () => void): void {
  const tl = h.scene.add.timeline(events);
  h.live.add(tl);
  tl.once('complete', () => {
    h.live.delete(tl);
    h.scene.time.delayedCall(1, () => tl.systems && tl.destroy());
    done();
  });
  tl.play();
}

const move = (t: Tile, x: number, y: number, ms: number, ease = 'Quad.easeInOut'): Events[number] => ({
  at: 0,
  tween: { targets: t.box, x, y, duration: ms, ease },
});

/** A swap that makes no line: out and back, with a shake. */
export function swing(h: Host, a: number, c: number, done: () => void): void {
  const ta = h.grid[a];
  const tc = h.grid[c];
  if (!ta || !tc) return done();
  const out = (t: Tile, to: number, at: number): Events[number] => ({
    at,
    tween: { targets: t.box, x: cellX(to), y: cellY(to), duration: 110, ease: 'Sine.easeInOut' },
  });
  seq(h, [out(ta, c, 0), out(tc, a, 0), out(ta, a, 150), out(tc, c, 150), { at: 270, run: () => undefined }], done);
}

export function playTurn(h: Host, turn: Turn, done: () => void): void {
  const ta = h.grid[turn.a]!;
  const tc = h.grid[turn.c]!;
  h.grid[turn.a] = tc;
  h.grid[turn.c] = ta;
  const go = (k: number): void => {
    if (k >= turn.steps.length) return finish(h, turn, done);
    runStep(h, turn.steps[k]!, () => go(k + 1));
  };
  seq(h, [move(ta, cellX(turn.c), cellY(turn.c), 130), move(tc, cellX(turn.a), cellY(turn.a), 130), { at: 150, run: () => undefined }], () => go(0));
}

function runStep(h: Host, st: Step, done: () => void): void {
  const events: Events = [];
  const { clear } = st;
  const mergeTo = new Map<number, number>();
  for (const s of clear.spawned) for (const f of s.from) mergeTo.set(f, s.i);
  const chainColour = CHAIN_COLOR[Math.min(st.chain - 1, CHAIN_COLOR.length - 1)]!;

  events.push({
    at: 0,
    run: () => {
      let sx = 0;
      let sy = 0;
      for (const c of clear.cleared) {
        const t = h.grid[c.i];
        h.grid[c.i] = null;
        if (!t) continue;
        sx += cellX(c.i);
        sy += cellY(c.i);
        const dest = mergeTo.get(c.i);
        if (dest != null) {
          h.scene.tweens.add({
            targets: t.box, x: cellX(dest), y: cellY(dest), scale: 0.6, alpha: 0.2, duration: 190, ease: 'Quad.easeIn',
            onComplete: () => h.pool.put(t),
          });
          continue;
        }
        h.fx.explode(cellX(c.i), cellY(c.i), CREATURE[c.kind]!, c.special === 'none' ? 7 : 14);
        h.scene.tweens.add({
          targets: t.box, scale: 0, alpha: 0, angle: (c.i % 2 ? 1 : -1) * 50, duration: 230, ease: 'Back.easeIn',
          onComplete: () => h.pool.put(t),
        });
      }
      const n = Math.max(1, clear.cleared.length);
      const text = st.chain > 1 ? `+${clear.points}  x${st.chain}` : `+${clear.points}`;
      h.fx.pop(sx / n, sy / n - 10, text, chainColour, 26 + Math.min(st.chain, 5) * 5);
      for (const i of clear.sandBroken) h.breakSand(i);
      const big = st.chain >= 3 || clear.spawned.some((s) => s.special === 'whirl') || clear.cleared.length >= 10;
      if (big && !h.preview) h.scene.cameras.main.flash(170, 190, 225, 255);
    },
  });
  for (const s of clear.spawned) {
    events.push({
      at: 190,
      run: () => {
        const t = h.grid[s.i];
        if (!t) return;
        setKind(t, s.kind, s.special);
        h.fx.explode(cellX(s.i), cellY(s.i), 0xffffff, 10);
        h.scene.tweens.add({ targets: t.box, scale: { from: 1.5, to: 1 }, duration: 260, ease: 'Back.easeOut' });
      },
    });
  }
  const rows = Math.max(0, ...st.moves.map((m) => Math.floor(m.to / W) - Math.floor(m.from / W)));
  const perCol = new Map<number, number>();
  for (const f of st.fills) perCol.set(f.i % W, (perCol.get(f.i % W) ?? 0) + 1);
  const fallRows = Math.max(rows, ...perCol.values(), 0);
  const fallMs = fallRows ? Math.min(180 + fallRows * 70, 620) : 0;
  events.push({
    at: 270,
    run: () => {
      const moving = st.moves.map((m) => ({ t: h.grid[m.from], to: m.to, rows: Math.floor((m.to - m.from) / W) }));
      for (const m of st.moves) h.grid[m.from] = null;
      for (const m of moving) {
        if (!m.t) continue;
        h.grid[m.to] = m.t;
        h.scene.tweens.add({ targets: m.t.box, y: cellY(m.to), duration: Math.min(150 + m.rows * 70, 600), ease: 'Bounce.easeOut' });
      }
      for (const f of st.fills) {
        const n = perCol.get(f.i % W)!;
        const t = h.pool.get(f.kind, 'none', cellX(f.i), cellY(f.i) - n * TILE);
        t.box.setAlpha(0);
        h.grid[f.i] = t;
        h.scene.tweens.add({ targets: t.box, alpha: 1, duration: 140 });
        h.scene.tweens.add({ targets: t.box, y: cellY(f.i), duration: Math.min(180 + n * 70, 620), ease: 'Bounce.easeOut' });
      }
    },
  });
  events.push({ at: 270 + fallMs + 60, run: () => undefined });
  seq(h, events, done);
}

/** After the last step: a reshuffle spins the creatures into place; then the grid is made to match the board. */
function finish(h: Host, turn: Turn, done: () => void): void {
  if (!turn.reshuffled) {
    sync(h);
    return done();
  }
  const tiles = h.grid.filter((t): t is Tile => t != null);
  seq(
    h,
    [
      { at: 0, tween: { targets: tiles.map((t) => t.box), scale: 0, angle: 180, duration: 260, ease: 'Back.easeIn' } },
      { at: 290, run: () => { sync(h); for (const t of tiles) h.scene.tweens.add({ targets: t.box, scale: 1, angle: 0, duration: 300, ease: 'Back.easeOut' }); } },
      { at: 620, run: () => undefined },
    ],
    done,
  );
}

/** Makes every tile match the board (also the way a fresh round puts its creatures down). */
export function sync(h: Host): void {
  const b = h.board();
  b.cells.forEach((cell, i) => {
    let t = h.grid[i] ?? null;
    if (!cell) {
      if (t) h.pool.put(t);
      h.grid[i] = null;
      return;
    }
    if (!t) t = h.grid[i] = h.pool.get(cell.kind, cell.special, cellX(i), cellY(i));
    if (t.kind !== cell.kind || t.special !== cell.special) setKind(t, cell.kind, cell.special);
    t.box.setPosition(cellX(i), cellY(i));
  });
}
