// A wandering curve drawn with a flat nib: Path#strokeProfile sets the pen along the path
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'The pen is an ellipse: width × strokeWidth, aspect (height / width) and angle, changing between the stops.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Color, StrokeProfileStop } = paper;

  // Nine points that drift on Lissajous orbits; the path runs smoothly through them.
  const count = 9;
  const ribbon = new Path({ strokeColor: new Color('#ffd7a8'), strokeWidth: 26 });
  for (let i = 0; i < count; i++) ribbon.add(new Point(40 + i * 60, 200));
  const echo = ribbon.clone();
  echo.strokeColor = new Color(0.55, 0.35, 1, 0.45);
  echo.sendToBack();

  let nib = 0.18;
  let turns = 1;

  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    ribbon.segments.forEach((segment, i) => {
      segment.point = new Point(
        40 + i * 60 + Math.sin(t * 0.9 + i * 0.8) * 22,
        200 + Math.sin(t * 1.3 + i * 0.9) * 110 * Math.sin(i / (count - 1) * Math.PI),
      );
    });
    ribbon.smooth({ type: 'continuous' });

    // Stops are lengths along the path, so they are rebuilt from path.length every frame.
    const length = ribbon.length;
    // Plain objects work too in JavaScript; the typings want StrokeProfileStop instances.
    ribbon.strokeProfile = [
      new StrokeProfileStop({ offset: 0, width: 0.1, aspect: nib, angle: 35 }),
      new StrokeProfileStop({ offset: length * 0.3, width: 1.2, angle: 35 + 90 * turns }),
      new StrokeProfileStop({ offset: length * 0.65, width: 0.45, angle: 35 + 180 * turns }),
      new StrokeProfileStop({ offset: length, width: 0.05, aspect: nib, angle: 35 + 360 * turns }),
    ];

    // The echo is the same curve a moment ago, with a round pen that tapers.
    echo.segments.forEach((segment, i) => {
      segment.point = segment.point.add(ribbon.segments[i]!.point.subtract(segment.point).multiply(0.08));
    });
    echo.smooth({ type: 'continuous' });
    echo.strokeProfile = [
      new StrokeProfileStop({ offset: 0, width: 0.05 }),
      new StrokeProfileStop({ offset: echo.length / 2, width: 0.7 }),
      new StrokeProfileStop({ offset: echo.length, width: 0.05 }),
    ];
  };

  slider(stage, 'nib aspect', 0.05, 1, 0.05, nib, (v) => (nib = v));
  slider(stage, 'pen turns', 0, 3, 0.25, turns, (v) => (turns = v));
  return stage.dispose;
};

export default mount;
