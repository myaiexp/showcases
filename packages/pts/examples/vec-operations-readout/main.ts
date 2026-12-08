// Vec.add, subtract, dot, cross2D, magnitude and unit on two vectors, one of them held by the pointer
import { CanvasSpace, Vec } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Vector a turns by itself; vector b follows the pointer. Every Vec call works on plain arrays.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const o = [space.center.x, space.center.y];
    const t = time / 1000;
    const r = Math.min(space.width, space.height) * 0.3;
    const a = [Math.cos(t * 0.6) * r, Math.sin(t * 0.6) * r * 0.8];
    const b = [space.pointer.x - o[0]!, space.pointer.y - o[1]!];
    const at = (v: number[]): [number, number] => [o[0]! + v[0]!, o[1]! + v[1]!];

    // Vec.add and friends change their first argument in place, so copy first
    const sum = Vec.add([...a], b) as number[];
    const diff = Vec.subtract([...a], b) as number[];
    const dot = Vec.dot(a, b);
    const cross = Vec.cross2D(a, b); // positive when b is clockwise of a on screen
    const ua = Vec.unit([...a]) as number[];
    const proj = Vec.multiply([...(Vec.unit([...b]) as number[])], dot / Vec.magnitude(b)) as number[]; // a projected onto b

    form.fill('rgba(255,255,255,0.05)').stroke('rgba(255,255,255,0.15)', 1).polygon([o as [number, number], at(a), at(sum), at(b)]);
    form.strokeOnly('#7fd3ff', 3).line([o, at(a)]);
    form.strokeOnly('#ffd166', 3).line([o, at(b)]);
    form.strokeOnly('#8aea92', 2).line([o, at(sum)]);
    form.strokeOnly('#ff8fa3', 2).line([at(b), at(a)]);
    form.strokeOnly('rgba(127,211,255,0.7)', 2).line([o, at(proj)]);
    form.strokeOnly('rgba(255,255,255,0.4)', 1).point(o as [number, number], 24, 'circle');
    form.fillOnly('#7fd3ff').point(at(a), 5, 'circle');
    form.fillOnly('#ffd166').point(at(b), 5, 'circle');
    form.font(stage.preview ? 11 : 14).fillOnly('#7fd3ff').text([at(a)[0] + 8, at(a)[1] - 6], 'a');
    form.fillOnly('#ffd166').text([at(b)[0] + 8, at(b)[1] - 6], 'b');
    form.fillOnly('#8aea92').text([at(sum)[0] + 8, at(sum)[1] - 6], 'a + b');
    stage.info(
      `Vec.add(a, b)      [${sum[0]!.toFixed(1)}, ${sum[1]!.toFixed(1)}]\nVec.subtract(a, b) [${diff[0]!.toFixed(1)}, ${diff[1]!.toFixed(1)}]\n` +
        `Vec.dot(a, b)      ${dot.toFixed(1)}   (a on b: ${Vec.magnitude(proj).toFixed(1)} long)\nVec.cross2D(a, b)  ${cross.toFixed(1)}\n` +
        `Vec.magnitude(a)   ${Vec.magnitude(a).toFixed(1)}   Vec.unit(a) [${ua[0]!.toFixed(2)}, ${ua[1]!.toFixed(2)}]`,
    );
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.1 });
  stage.say(stage.preview ? 'Vec.add, dot, cross2D, unit' : 'Vec.add(a, b) · Vec.dot(a, b) · Vec.cross2D(a, b) · Vec.unit(a) · Vec.magnitude(a)');
  return stage.dispose;
};

export default mount;
