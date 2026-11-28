// Two columns of AreaText that reflow around a drifting moon: Item#textWrap pushes them aside
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox, slider } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const COPY =
  'Night fell over the harbour and the lamps came on one by one along the quay. ' +
  'The fishing boats rocked at their moorings, ropes creaking, while the last gulls ' +
  'settled on the roofs of the sheds. Somewhere a radio played an old waltz. ' +
  'The tide turned without anyone noticing, and the water slid back past the pilings, ' +
  'carrying a crate, a gull feather and the reflection of every window in town. ' +
  'Above it all the moon climbed slowly, white and round, pushing the clouds aside ' +
  'as if it had somewhere to be. The words on this page do the same: they step out of ' +
  'its way, line by line, and close up again behind it as it passes. ' +
  'By midnight the quay was empty, the lamps hummed, and the waltz had ended.';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'The moon is a circle with textWrap = { offset }: the AreaText below it in the layer breaks its lines around it.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { AreaText, Rectangle, Path, Color, Point } = paper;

  void loadFonts().then(() => {
    if (stage.disposed) return;
    stage.run(() => {
      // The text flows in a rectangle divided into two columns.
      const text = new AreaText(new Rectangle(30, 26, 500, 348));
      text.columns = 2;
      text.gutter = 28;
      text.content = `${COPY} ${COPY}`;
      text.fontFamily = 'Lora';
      text.fontSize = 15;
      text.lineHeight = 1.4;
      text.justification = 'justify';
      text.fillColor = new Color('#d9dde8');

      // Above the text in the same layer, so it wraps around it.
      const moon = new Path.Circle({ center: [280, 200], radius: 62 });
      moon.fillColor = new Color({
        gradient: { stops: ['#fffbe6', '#ffe39a', '#e0a95a'], radial: true },
        origin: new Point(262, 182),
        destination: new Point(342, 200),
      });
      moon.textWrap = { offset: 14 };

      let speed = 1;
      let invert = false;
      let offset = 14;
      scope.view.onFrame = (event: { time: number }) => {
        const t = event.time * 0.45 * speed;
        moon.position = new Point(280 + Math.sin(t) * 190, 200 + Math.sin(t * 1.7) * 110);
        moon.textWrap = { offset, invert };
      };

      slider(stage, 'offset', 0, 40, 1, offset, (v) => (offset = v));
      slider(stage, 'speed', 0, 3, 0.1, speed, (v) => (speed = v));
      checkbox(stage, 'invert (text inside the moon)', invert, (v) => (invert = v));
    });
  });
  return stage.dispose;
};

export default mount;
