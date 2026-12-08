// Curve.cardinalToBezier turns cardinal anchors into Bezier points that form.bezier draws as one native path
import { CanvasSpace, Curve, Group, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Yellow is the native Bezier path. The pink polyline is the same curve sampled with Curve.bezier at few steps.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  let alpha = 0;
  let steps = 4;
  let tension = 0.5;

  space.add((time) => {
    const t = time / 1000;
    const pts = new Group();
    for (let i = 0; i < 6; i++) {
      pts.push(new Pt(space.width * (0.1 + i * 0.16), space.height * (0.5 + 0.28 * Math.sin(t * 0.8 + i * 1.7))));
    }
    // 3(n - 1) + 1 points: each anchor is followed by the two handles of the segment that starts there
    const chain = Curve.cardinalToBezier(pts, tension, alpha);
    form.strokeOnly('#ff8fa3', 1.5).line(Curve.bezier(chain, steps));
    form.strokeOnly('#ffd166', 3).bezier(chain);

    // handles: every anchor to the control points beside it
    for (let i = 0; i + 2 < chain.length; i += 3) {
      form.strokeOnly('rgba(255,255,255,0.3)', 1).line([chain[i]!, chain[i + 1]!]);
      form.strokeOnly('rgba(255,255,255,0.3)', 1).line([chain[i + 2]!, chain[i + 3] ?? chain[i + 2]!]);
    }
    form.fillOnly('rgba(255,255,255,0.8)').points(chain.filter((_, i) => i % 3 !== 0), 2.5, 'circle');
    form.fillOnly('#fff').points(pts, 5, 'circle');
    stage.info(`${pts.length} anchors → Curve.cardinalToBezier → ${chain.length} Pts (3 × ${pts.length - 1} + 1)\nalpha ${alpha}: 0 uniform, 0.5 centripetal, 1 chordal`);
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Tension', { min: 0, max: 1, step: 0.05, value: tension, onInput: (v) => (tension = v) });
  stage.select('Alpha', {
    options: [{ value: 0, label: '0 uniform' }, { value: 0.5, label: '0.5 centripetal' }, { value: 1, label: '1 chordal' }],
    value: alpha,
    onChange: (v) => (alpha = v),
  });
  stage.slider('Sample steps', { min: 2, max: 30, step: 1, value: steps, onInput: (v) => (steps = v) });
  stage.say(stage.preview ? 'cardinalToBezier → form.bezier' : 'form.bezier(Curve.cardinalToBezier(pts)) against Curve.bezier(chain, steps)');
  return stage.dispose;
};

export default mount;
