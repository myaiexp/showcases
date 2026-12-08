// Line.collinear tests whether three Pts sit on one straight line
import { CanvasSpace, Line, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the third Pt turns green when it lies on the line through the first two.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let threshold = 0.12;

  space.add((time) => {
    const t = time / 1000;
    const c = space.center;
    const span = space.width * 0.28;
    const p1 = c.$add(-span, Math.sin(t * 0.5) * 50);
    const p2 = c.$add(span, Math.cos(t * 0.4) * 50);
    const p3 = space.pointer;
    const on = Line.collinear(p1, p2, p3, threshold);
    const side = Line.sideOfPt2D([p1, p2], p3); // negative on the left, positive on the right

    const dir = p2.$subtract(p1).unit();
    form.strokeOnly(on ? 'rgba(123,216,143,0.8)' : 'rgba(255,255,255,0.2)', on ? 3 : 1.5).line([p1.$subtract(dir.$multiply(1000)), p1.$add(dir.$multiply(1000))]);
    form.fillOnly('#ffd166').points([p1, p2], 6, 'circle');
    form.fillOnly(on ? '#7bd88f' : side < 0 ? '#4dabff' : '#ff8f5a').point(p3 as Pt, 8, 'circle');
    stage.info(`Line.collinear( p1, p2, p3, ${threshold.toFixed(2)} ) = ${on}\nLine.sideOfPt2D( [p1, p2], p3 ) = ${side.toFixed(0)}  (${side < 0 ? 'left, blue' : 'right, orange'})`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });
  stage.slider('threshold', { min: 0.01, max: 0.5, step: 0.01, value: threshold, onInput: (v) => (threshold = v) });
  stage.say('Line.collinear( p1, p2, p3, threshold ), Line.sideOfPt2D');
  return stage.dispose;
};

export default mount;
