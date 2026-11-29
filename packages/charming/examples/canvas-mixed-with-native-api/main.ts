// A neon clock: Charming's helpers and the native 2D API drawing on the same context
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const cx = width / 2;
  const cy = height / 2;
  const R = Math.min(width, height) * 0.42;

  stage.loop(() => {
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    const min = now.getMinutes() + sec / 60;
    const hour = (now.getHours() % 12) + min / 60;

    // Native: a radial gradient background.
    const sky = context.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
    sky.addColorStop(0, '#1a1030');
    sky.addColorStop(1, '#0d0f14');
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    // Native glow, Charming ring.
    context.shadowColor = '#ff2e93';
    context.shadowBlur = 18;
    context.strokeStyle = '#ff2e93';
    context.lineWidth = 3;
    cm.strokeCircle(context, cx, cy, R);

    // Native save/translate/rotate for the twelve ticks, Charming strokeLine for each one.
    context.strokeStyle = '#00e5ff';
    context.shadowColor = '#00e5ff';
    context.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      context.save();
      context.translate(cx, cy);
      context.rotate((i / 12) * Math.PI * 2);
      cm.strokeLine(context, 0, -R * 0.86, 0, -R * 0.74);
      context.restore();
    }

    // Hands: strokeLine from the centre.
    const hand = (turns: number, length: number, lineWidth: number, color: string): void => {
      const a = turns * Math.PI * 2 - Math.PI / 2;
      context.strokeStyle = color;
      context.shadowColor = color;
      context.lineWidth = lineWidth;
      context.lineCap = 'round';
      cm.strokeLine(context, cx, cy, cx + Math.cos(a) * R * length, cy + Math.sin(a) * R * length);
    };
    hand(hour / 12, 0.45, 5, '#00e5ff');
    hand(min / 60, 0.68, 3, '#00e5ff');
    hand(sec / 60, 0.78, 1.5, '#ffd166');
    context.fillStyle = '#ffd166';
    cm.fillCircle(context, cx, cy, 5);

    // The time as text, in a font built by cssFont.
    context.shadowBlur = 8;
    context.fillStyle = '#ff9ccf';
    context.font = cm.cssFont({ fontSize: Math.round(R * 0.12), fontFamily: 'monospace', fontWeight: 'bold' });
    context.textAlign = 'center';
    context.fillText(now.toTimeString().slice(0, 8), cx, cy + R * 0.38);
    context.shadowBlur = 0;
  });

  return stage.dispose;
};

export default mount;
