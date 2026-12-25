// Touch input: t.touches, tap, doubleTap, longPress, swipe, pinch and rotateGesture handlers
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'On a touch screen: tap, double-tap, long-press, swipe, pinch or twist with two fingers. Mouse does nothing here.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const marks: { x: number; y: number; glyph: string; age: number }[] = [];
  let scale = 1;
  let angle = 0;
  const mark = (x: number, y: number, glyph: string): void => {
    if (Number.isFinite(x)) marks.push({ x, y, glyph, age: 0 });
  };

  // Every gesture handler gets the touch(es) in grid coordinates, plus its own extras.
  t.tap((d) => (mark(d.touch.x, d.touch.y, 'T'), stage.say('tap')));
  t.doubleTap((d) => (mark(d.touch.x, d.touch.y, 'D'), stage.say(`doubleTap (taps = ${d.taps})`)));
  t.longPress((d) => (mark(d.touch.x, d.touch.y, 'L'), stage.say(`longPress ${Math.round(d.duration)} ms`)));
  t.swipe((d) => (mark(d.touch.x, d.touch.y, d.direction.x > 0 ? '>' : '<'), stage.say(`swipe distance ${Math.round(d.distance)}`)));
  t.pinch((d) => {
    scale = Math.max(0.4, Math.min(3, scale * d.deltaScale));
    stage.say(`pinch scale ${d.scale.toFixed(2)}`);
  });
  t.rotateGesture((d) => {
    angle += d.deltaRotation;
    stage.say(`rotateGesture ${d.rotation.toFixed(0)}°`);
  });

  t.draw(() => {
    t.background(6, 8, 16);
    const { cols, rows } = t.grid!;
    // Cards have no touch: animate the same state a pinch and twist would drive.
    if (stage.preview) {
      scale = 1.4 + 0.8 * Math.sin(t.secs);
      angle = t.secs * 40;
      if (t.frameCount % 45 === 0) mark(Math.sin(t.secs * 3) * cols * 0.35, Math.cos(t.secs * 2) * rows * 0.3, 'TDL'[Math.floor(t.secs) % 3]!);
    }
    t.push();
    t.rotateZ(angle);
    t.scale(scale, scale);
    t.char('X');
    t.charColor(255, 190, 100);
    t.rect(6, 3);
    t.pop();

    for (let i = marks.length - 1; i >= 0; i--) {
      const m = marks[i]!;
      if (++m.age > 60) {
        marks.splice(i, 1);
        continue;
      }
      t.char(m.glyph);
      t.charColor(120, 255, 190, 255 * (1 - m.age / 60));
      t.push();
      t.translate(m.x, m.y);
      t.point();
      t.pop();
    }
    // Live fingers are polled from t.touches.
    for (const touch of t.touches) {
      if (!Number.isFinite(touch.x)) continue;
      t.char('○');
      t.charColor(0, 220, 255);
      t.push();
      t.translate(touch.x, touch.y);
      t.point();
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
