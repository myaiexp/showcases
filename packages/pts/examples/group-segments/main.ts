// Group.segments cuts a ring of Pts into lines, triangles and quads
import { CanvasSpace, Create, Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MODES = [
  { n: 2, s: 1, loop: false, label: 'segments( 2, 1 )' },
  { n: 2, s: 1, loop: true, label: 'segments( 2, 1, true )' },
  { n: 3, s: 1, loop: true, label: 'segments( 3, 1, true )' },
  { n: 3, s: 3, loop: false, label: 'segments( 3, 3 )' },
  { n: 4, s: 2, loop: true, label: 'segments( 4, 2, true )' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Nine Pts on a wobbling ring. Pick how many Pts each segment takes and how far to step.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let mode = 0;

  space.add((time) => {
    const R = Math.min(space.width, space.height) * 0.36;
    const t = time / 1000;
    // nine Pts around a ring, each pushed in and out
    const ring = Group.fromPtArray(Create.radialPts(space.center, R, 9).map((p, i) => {
      const k = 0.75 + 0.25 * Math.sin(t * 1.2 + i * 1.9);
      return space.center.$add(p.$subtract(space.center).multiply(k));
    }));
    const { n, s, loop } = MODES[mode]!;
    const segs = ring.segments(n, s, loop); // an array of Groups

    segs.forEach((seg, i) => {
      const hue = (i * 360) / segs.length;
      if (n === 2) form.strokeOnly(`hsl(${hue},80%,65%)`, 3).line(seg);
      else form.fill(`hsla(${hue},80%,60%,0.25)`).stroke(`hsl(${hue},80%,65%)`, 2).polygon(seg);
    });
    ring.forEach((p, i) => {
      form.fillOnly('#fff').point(p, 4, 'circle').font(11).text(p.$add(7, -7), String(i));
    });
    stage.info(`ring.${MODES[mode]!.label}\n= ${segs.length} segments, each a Group of ${n} Pts`);
  });

  space.play();
  if (stage.preview) stage.every(2200, () => (mode = (mode + 1) % MODES.length));
  stage.select('segments', {
    options: MODES.map((m, i) => ({ value: i, label: m.label })),
    value: 0,
    onChange: (v) => (mode = v),
  });
  stage.say('ring.segments( pts, step, loopBack )');
  return stage.dispose;
};

export default mount;
