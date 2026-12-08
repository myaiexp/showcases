// UIButtons in every built-in shape (rectangle, circle, polygon, line, polyline) lighting up under the pointer
import { CanvasSpace, Circle, Const, Group, Line, Polygon, Pt, Rectangle, UIButton, UIShape } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No clicks needed: each UI hit-tests the pointer against its own shape, and its "hover" state follows. Lines and polylines use a lineThreshold.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let uis: UIButton[] = [];
  let threshold = 12;

  space.add({
    start: () => {
      const w = space.width;
      const h = space.height;
      const s = Math.min(w, h) * 0.16;
      const zig = new Group(...[0, 1, 2, 3, 4].map((i) => new Pt(w * (0.52 + i * 0.1), h * (i % 2 ? 0.66 : 0.9))));
      uis = [
        new UIButton(Rectangle.fromCenter([w * 0.18, h * 0.3], [s * 2, s * 1.3]), UIShape.rectangle),
        new UIButton(Circle.fromCenter([w * 0.5, h * 0.3], s), UIShape.circle),
        new UIButton(Polygon.fromCenter([w * 0.82, h * 0.3], s * 1.1, 5), UIShape.polygon),
        new UIButton(Line.fromAngle([w * 0.06, h * 0.72], Const.pi * 0.06, w * 0.36), UIShape.line, { lineThreshold: threshold }),
        new UIButton(zig, UIShape.polyline, { lineThreshold: threshold }),
      ];
      space.track(uis);
    },
    animate: () => {
      uis.forEach((u, i) => {
        const hot = u.state('hover') as boolean;
        const hue = i * 62 + 190;
        const fill = hot ? `hsl(${hue},80%,60%)` : `hsla(${hue},50%,40%,0.5)`;
        const edge = `hsl(${hue},80%,75%)`;
        if (u.shape === UIShape.line || u.shape === UIShape.polyline) {
          form.strokeOnly(hot ? '#fff' : edge, hot ? 7 : 3, 'round').line(u.group);
          form.strokeOnly(hot ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)', threshold * 2, 'round').line(u.group);
        } else {
          form.fill(fill).stroke(edge, 2);
          if (u.shape === UIShape.circle) form.circle(u.group);
          else if (u.shape === UIShape.rectangle) form.rect(u.group);
          else form.polygon(u.group);
        }
      });
      form.fillOnly('#fff').point(space.pointer, 3, 'circle');
      stage.info(uis.map((u) => `${u.shape.padEnd(10)} hover ${u.state('hover')}`).join('\n'));
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.3, margin: 0.06 });
  stage.slider('Line threshold', { min: 2, max: 30, step: 1, value: threshold, onInput: (v) => ((threshold = v), uis.slice(3).forEach((u) => u.state('lineThreshold', v))) });
  stage.say(stage.preview ? 'UIShape: hit tests' : 'new UIButton(group, UIShape.line | polyline | polygon | circle | rectangle)');
  return stage.dispose;
};

export default mount;
