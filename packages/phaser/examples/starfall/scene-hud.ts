// Starfall's HUD: score, shields, storm progress, title and over panels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { Panel } from './panels.ts';
import { COLOR, type GameCtx, type HudState, type RunResult } from './types.ts';

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
const fmt = (n: number): string => n.toLocaleString('en-US');
const clock = (ms: number): string => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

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

    const clockText = label(this, 0, 0, '0:00', { fontSize: '13px', fontStyle: '700', color: '#9fb3e8' }).setOrigin(1, 0);
    const graze = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '700', color: hex(COLOR.amber) });
    const banner = label(this, 0, 0, '', { fontSize: '34px', fontStyle: '900', color: hex(COLOR.amber) }).setOrigin(0.5).setAlpha(0);
    const bar = this.add.graphics();
    const pips = [0, 1, 2].map(() => this.add.image(0, 0, 'comet').setScale(0.2));
    let s: Screen = { width: 0, height: 0, res: 1 };
    let h: HudState | null = null;

    const cta = touch ? 'Tap to play' : 'Click to play';
    const controls = touch
      ? 'Drag anywhere: the comet moves with your finger, so your thumb never covers it.'
      : 'Click and drag, or use the arrow keys or WASD.';
    const title = new Panel(
      this,
      [
        { text: 'STARFALL', style: { fontSize: '42px', fontStyle: '900', color: hex(COLOR.comet) }, gap: 6 },
        { text: 'Survive the two-minute storm. Slip close to sparks to graze them for points.', style: { fontSize: '16px', fontStyle: '600', color: '#d9d4ff' }, gap: 10 },
        { text: controls, style: { fontSize: '13px', fontStyle: '500', color: '#9a93d6', lineSpacing: 3 }, gap: 10 },
        { text: '', style: { fontSize: '14px', fontStyle: '700', color: hex(COLOR.amber) }, gap: 12 },
      ],
      cta,
      COLOR.ice,
    );
    const over = new Panel(
      this,
      [
        { text: 'COMET DOWN', style: { fontSize: '30px', fontStyle: '900', color: hex(COLOR.coral) }, gap: 0 },
        { text: '0', style: { fontSize: '56px', fontStyle: '900' }, gap: 2 },
        { text: '', style: { fontSize: '14px', fontStyle: '600', color: '#9a93d6' }, gap: 4 },
        { text: '', style: { fontSize: '16px', fontStyle: '800', color: hex(COLOR.amber) }, gap: 14 },
      ],
      cta.replace('play', 'play again'),
      COLOR.coral,
    );
    over.show(false);

    const setPhase = (phase: string): void => {
      title.show(phase === 'attract');
      if (phase !== 'over') over.show(false);
      if (phase === 'attract') title.set(3, flow.best == null ? '' : `Best ${fmt(flow.best)}`);
      title.layout(s);
    };
    let overAt = 0;
    const offFlow = flow.on((p) => {
      if (p === 'over') overAt = this.time.now;
      setPhase(p);
    });
    const onResult = (r: RunResult): void => {
      over.set(0, r.cleared ? 'STORM CLEARED' : 'COMET DOWN');
      over.rows[0]!.setColor(r.cleared ? hex(COLOR.amber) : hex(COLOR.coral));
      over.set(1, fmt(r.score));
      over.set(2, `${clock(r.seconds * 1000)} survived, ${r.grazes} grazes`);
      over.set(3, r.isNew ? 'NEW BEST' : r.best == null ? '' : `Best ${fmt(r.best)}`);
      over.layout(s);
      over.show(true);
    };
    world.events.on('result', onResult);
    const onBanner = (text: string): void => {
      this.tweens.killTweensOf(banner);
      banner.setText(text);
      if (text) {
        banner.setAlpha(1).setScale(1.2);
        this.tweens.add({ targets: banner, scale: 1, duration: 500, ease: 'Cubic.out' });
      } else banner.setAlpha(0);
    };
    world.events.on('banner', onBanner);

    this.input.on('pointerdown', () => {
      if (flow.phase === 'attract' || (flow.phase === 'over' && this.time.now - overAt > 650)) flow.play();
    });

    const draw = (st: HudState): void => {
      h = st;
      const sc = fmt(st.score);
      if (score.text !== sc) score.setText(sc);
      const c = clock(st.t);
      if (clockText.text !== c) clockText.setText(c);
      const g = st.grazes > 0 ? `GRAZE ${st.grazes}` : '';
      if (graze.text !== g) graze.setText(g);
      pips.forEach((p, i) => p.setAlpha(i < st.shields ? 1 : 0.18));
      bar.clear();
      const w = s.width - 28;
      bar.fillStyle(0xffffff, 0.12).fillRoundedRect(14, 50, w, 4, 2);
      bar.fillStyle(COLOR.ice, 1).fillRoundedRect(14, 50, Math.max(4, (w * Math.min(1, st.t / st.total))), 4, 2);
    };
    world.events.on('hud', draw);

    onResize(this, (next) => {
      s = next;
      score.setPosition(14, 10);
      clockText.setPosition(s.width - 14, 58);
      graze.setPosition(14, 58);
      banner.setPosition(s.width / 2, s.height * 0.3);
      pips.forEach((p, i) => p.setPosition(s.width - 24 - i * 28, 26));
      title.layout(s);
      over.layout(s);
      if (h) draw(h);
    });
    setPhase(flow.phase);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offFlow();
      world.events.off('hud', draw);
      world.events.off('result', onResult);
      world.events.off('banner', onBanner);
    });
  }
}
