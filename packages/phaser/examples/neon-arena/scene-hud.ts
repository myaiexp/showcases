// Neon Arena's HUD scene: score, multiplier, lives, timers, the title and game-over panels, thumb-sticks
import * as Phaser from 'phaser';
import { Stick } from '../../shared/game/stick.ts';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { Panel } from './panels.ts';
import { KILLS_PER_STEP, MAX_MULT } from './run.ts';
import { COLOR, type GameCtx, type HudState, type RunResult } from './types.ts';

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
const fmt = (n: number): string => n.toLocaleString('en-US');

export class Hud extends Phaser.Scene {
  private readonly ctx: GameCtx;

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    hudCamera(this);
    const { flow } = this.ctx;
    const preview = flow.preview;
    const touch = this.sys.game.device.input.touch;
    const world = this.scene.get('world');

    const score = label(this, 0, 0, '0', { fontSize: preview ? '24px' : '28px', fontStyle: '800' });
    if (preview) {
      onResize(this, () => score.setPosition(12, 10));
      const show = (h: HudState): void => {
        const t = fmt(h.score);
        if (score.text !== t) score.setText(t);
      };
      world.events.on('hud', show);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => world.events.off('hud', show));
      return;
    }

    const mult = label(this, 0, 0, '', { fontSize: '18px', fontStyle: '800', color: hex(COLOR.cyan) });
    const wave = label(this, 0, 0, '', { fontSize: '14px', fontStyle: '800', color: '#9fb3e8' }).setOrigin(1, 0);
    const banner = label(this, 0, 0, '', { fontSize: '34px', fontStyle: '900' }).setOrigin(0.5).setAlpha(0);
    const bars = this.add.graphics();
    const lives = [0, 1, 2].map(() => this.add.image(0, 0, 'ship').setScale(0.55));
    const icons = [this.add.image(0, 0, 'pickup-spread').setScale(0.62), this.add.image(0, 0, 'pickup-shield').setScale(0.62)];
    let s: Screen = { width: 0, height: 0, res: 1 };
    let h: HudState | null = null;
    let lastWave = 0;

    const controls = touch
      ? 'Left thumb moves. Right thumb aims and fires.\nWith a mouse: WASD or arrows move, the pointer aims, hold to fire.'
      : 'WASD or arrows to move. The mouse aims, hold to fire.';
    const cta = touch ? 'Tap to play' : 'Click to play';
    const title = new Panel(
      this,
      [
        { text: 'NEON ARENA', style: { fontSize: '40px', fontStyle: '900', color: hex(COLOR.cyan) }, gap: 6 },
        { text: 'Clear every wave. Kills without a hit build the multiplier.', style: { fontSize: '16px', fontStyle: '600', color: '#d6e4ff' }, gap: 12 },
        { text: controls, style: { fontSize: '13px', fontStyle: '500', color: '#8fa6d6', lineSpacing: 4 }, gap: 12 },
        { text: '', style: { fontSize: '14px', fontStyle: '700', color: '#ffd37a' }, gap: 12 },
        { text: cta, style: { fontSize: '22px', fontStyle: '800', color: hex(COLOR.ink), backgroundColor: hex(COLOR.cyan), padding: { x: 20, y: 8 } }, gap: 0 },
      ],
      COLOR.cyan,
    );
    const over = new Panel(
      this,
      [
        { text: 'GAME OVER', style: { fontSize: '32px', fontStyle: '900', color: hex(COLOR.pink) }, gap: 2 },
        { text: '0', style: { fontSize: '58px', fontStyle: '900' }, gap: 2 },
        { text: '', style: { fontSize: '16px', fontStyle: '800', color: '#ffd37a' }, gap: 14 },
        { text: cta.replace('play', 'play again'), style: { fontSize: '22px', fontStyle: '800', color: hex(COLOR.ink), backgroundColor: hex(COLOR.cyan), padding: { x: 20, y: 8 } }, gap: 0 },
      ],
      COLOR.pink,
    );
    for (const p of [title, over]) {
      this.tweens.add({ targets: p.rows[p.rows.length - 1], alpha: 0.7, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    over.show(false);

    if (touch) {
      const move = new Stick(this, (z) => ({ x: 0, y: 70, width: z.width / 2, height: z.height - 70 }), { radius: 54, tint: COLOR.cyan });
      const aim = new Stick(this, (z) => ({ x: z.width / 2, y: 70, width: z.width / 2, height: z.height - 70 }), { radius: 54, tint: COLOR.pink });
      this.ctx.sticks = { move, aim };
    }

    const setPhase = (phase: string): void => {
      title.show(phase === 'attract');
      if (phase !== 'over') over.show(false);
      if (phase !== 'play') {
        this.ctx.sticks?.move.release();
        this.ctx.sticks?.aim.release();
      }
      if (phase === 'attract') title.set(3, flow.best == null ? '' : `Best ${fmt(flow.best)}`);
      title.layout(s);
    };
    let overAt = 0;
    const offFlow = flow.on((p) => {
      if (p === 'over') overAt = this.time.now;
      setPhase(p);
    });
    const onResult = (r: RunResult): void => {
      over.set(1, fmt(r.score));
      over.set(2, r.isNew ? 'NEW BEST' : r.best == null ? '' : `Best ${fmt(r.best)}`);
      over.layout(s);
      over.show(true);
    };
    world.events.on('result', onResult);

    this.input.on('pointerdown', () => {
      if (flow.phase === 'attract' || (flow.phase === 'over' && this.time.now - overAt > 650)) flow.play();
    });

    const draw = (st: HudState): void => {
      h = st;
      if (st.wave !== lastWave) {
        lastWave = st.wave;
        wave.setText(st.wave > 0 ? `WAVE ${st.wave}` : '');
        if (st.wave > 0) {
          banner.setText(`WAVE ${st.wave}`).setAlpha(1).setScale(1.25);
          this.tweens.killTweensOf(banner);
          this.tweens.add({ targets: banner, alpha: 0, scale: 1, duration: 1400, ease: 'Cubic.out' });
        }
      }
      const sc = fmt(st.score);
      if (score.text !== sc) score.setText(sc);
      const m = `×${st.mult}`;
      if (mult.text !== m) mult.setText(m);
      lives.forEach((l, i) => l.setVisible(i < st.lives));
      bars.clear();
      const frac = st.mult >= MAX_MULT ? 1 : (st.streak % KILLS_PER_STEP) / KILLS_PER_STEP;
      bars.fillStyle(0xffffff, 0.12).fillRect(14, 70, 64, 4);
      bars.fillStyle(COLOR.cyan, 1).fillRect(14, 70, 64 * frac, 4);
      const cx = s.width / 2;
      [st.spread, st.shield].forEach((v, i) => {
        icons[i]!.setVisible(v > 0).setPosition(cx - 40 + i * 80, 24);
        if (v > 0) {
          bars.fillStyle(0xffffff, 0.12).fillRect(cx - 40 + i * 80 - 18, 40, 36, 3);
          bars.fillStyle(i === 0 ? COLOR.green : COLOR.blue, 1).fillRect(cx - 40 + i * 80 - 18, 40, 36 * v, 3);
        }
      });
    };
    world.events.on('hud', draw);

    onResize(this, (next) => {
      s = next;
      score.setPosition(14, 10);
      mult.setPosition(14, 44);
      wave.setPosition(s.width - 14, 14);
      banner.setPosition(s.width / 2, s.height * 0.28);
      lives.forEach((l, i) => l.setPosition(s.width - 26 - i * 26, 48));
      title.layout(s);
      over.layout(s);
      if (h) draw(h);
    });
    setPhase(flow.phase);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offFlow();
      world.events.off('hud', draw);
      world.events.off('result', onResult);
    });
  }
}
