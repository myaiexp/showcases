// frame.active[].head: position, direction and width of the pen, driving a DOM element every frame
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The ring is as wide as the ink at the pen; the tick points where the pen is travelling. Both are ordinary elements.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';
  box.style.position = 'relative';

  const engine = stage.own(new TegakiEngine(box, { text: 'follow', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 } }));

  const pen = stage.own(document.createElement('div'));
  pen.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform';
  const ring = document.createElement('div');
  const tick = document.createElement('div');
  ring.style.cssText = 'position:absolute;border:2px solid #ffb020;border-radius:50%;box-sizing:border-box';
  tick.style.cssText = 'position:absolute;left:0;top:-1px;width:26px;height:2px;background:#ffb020';
  pen.append(ring, tick);
  box.append(pen);

  let last: NonNullable<ReturnType<typeof engine.frameAt>['active'][0]>['head'] | undefined;
  stage.frame(() => {
    // frameAt() with no argument is the engine's current time: the same on every time mode.
    const frame = engine.frameAt();
    const live = frame.active[0]?.head;
    // Between strokes there is no active head: rest on the last one, dimmed.
    const head = live ?? last ?? frame.strokes.findLast((s) => s.head)?.head;
    pen.style.opacity = live ? '1' : '0.35';
    if (!head) return;
    last = head;
    // The head is in px from the top-left of the engine's element: add where that sits in the pane.
    const [from, to] = [box.getBoundingClientRect(), engine.element.getBoundingClientRect()];
    const [x, y] = [head.x + to.left - from.left, head.y + to.top - from.top];
    pen.style.transform = `translate(${x}px, ${y}px) rotate(${head.angle}rad)`;
    const d = Math.max(8, head.width * 2);
    ring.style.cssText += `;width:${d}px;height:${d}px;left:${-d / 2}px;top:${-d / 2}px`;
    stage.info(`head  x ${head.x.toFixed(1)}  y ${head.y.toFixed(1)}  angle ${head.angle.toFixed(2)} rad  width ${head.width.toFixed(1)} px`);
  });

  stage.say('engine.frameAt().active[0].head → { x, y, angle, width }');
  return stage.dispose;
};

export default mount;
