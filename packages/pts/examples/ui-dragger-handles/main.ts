// Four UIDragger handles shape a Bezier curve; the scripted pointer drags them and onDrag moves each group
import { CanvasSpace, Circle, Curve, Group, UIDragger, UIShape, type Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the handles (try it yourself too). A UIDragger keeps the "offset" between pointer and shape, so the grab point does not jump.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();
  const ghost = createGhost(stage, space);

  let handles: UIDragger[] = [];
  let status = 'idle';

  space.add({
    start: () => {
      const w = space.width;
      const h = space.height;
      const spots: [number, number][] = [[0.12, 0.75], [0.3, 0.2], [0.7, 0.8], [0.88, 0.25]];
      handles = spots.map(([x, y]) => new UIDragger(Circle.fromCenter([w * x, h * y], stage.preview ? 11 : 15), UIShape.circle));
      handles.forEach((hd, i) => {
        // uidrag fires while the handle is held and the pointer moves
        hd.onDrag((target, pt) => {
          target.group[0]!.to((pt as Pt).$subtract(target.state('offset'))); // move the centre only: group[1] holds the radius
          status = `handle ${i} dragging, offset [${target.state('offset').x.toFixed(0)}, ${target.state('offset').y.toFixed(0)}]`;
        });
        hd.onDrop(() => (status = `handle ${i} dropped`));
      });
      space.track(handles);
    },
    animate: () => {
      if (!handles.length) return;
      const anchors = new Group(...handles.map((hd) => hd.group[0]!));
      form.strokeOnly('rgba(255,255,255,0.2)', 1).line(anchors);
      form.strokeOnly('#ffd166', 3).line(Curve.bezier(anchors, 40));
      handles.forEach((hd, i) => {
        const on = hd.state('dragging') as boolean;
        const hover = hd.state('hover') as boolean;
        form.fill(on ? '#ffd166' : hover ? '#9be7ff' : '#4cc9f0').stroke('#0d1120', 2).circle(hd.group);
        form.font(stage.preview ? 10 : 13).fillOnly('#0d1120').text([hd.group[0]!.x - 3, hd.group[0]!.y + 4], String(i));
      });
      stage.info(status);
    },
  });

  space.bindMouse().bindTouch().play();
  stage.play(async () => {
    await stage.wait(600);
    let k = 0;
    while (!stage.disposed) {
      const hd = handles[k++ % handles.length]!;
      const from = hd.group[0]!;
      const to: [number, number] = [space.width * (0.15 + 0.7 * ((k * 0.37) % 1)), space.height * (0.15 + 0.7 * ((k * 0.61) % 1))];
      await ghost.drag([[from.x, from.y], to], 1000);
      await stage.wait(400);
    }
  });
  stage.say(stage.preview ? 'UIDragger.onDrag' : 'new UIDragger(group, UIShape.circle) → onDrag((target, pt) => group[0].to(pt - offset))');
  return stage.dispose;
};

export default mount;
