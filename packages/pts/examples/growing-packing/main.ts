// A PoissonDisk grown a batch at a time with sample(), its Delaunay mesh forming around every new point
import { CanvasSpace, Color, Create, Num, PoissonDisk, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Points appear one batch per frame, never closer than the radius. The mesh joins whatever exists so far.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0e1a', retina: true }));
  const form = space.getForm();

  let radius = stage.preview ? 18 : 16;
  let perFrame = stage.preview ? 5 : 4;
  let disk: PoissonDisk;
  let holdUntil = 0;
  let runs = 0;
  const colours: string[] = [];

  const restart = (): void => {
    Num.seed('growing-packing-' + runs++);
    // setup() empties the group and places the first sample; sample(n) then adds up to n more.
    disk = new PoissonDisk().setup(space.innerBound, radius);
    colours.length = 0;
    holdUntil = 0;
  };

  space.add({
    start: () => restart(),

    animate: (time) => {
      if (!disk) return;
      if (!disk.done) disk.sample(perFrame);
      else if (!holdUntil) holdUntil = time + 2600;
      else if (time > holdUntil) restart();

      // Colour by order of arrival: the first points are warm, the last are cold.
      const total = Math.max(60, (space.width * space.height) / (radius * radius * 1.35));
      for (let i = colours.length; i < disk.length; i++) {
        colours.push(Color.oklch(0.55 + 0.3 * (i / total), 0.17, 30 + (i / total) * 290).toMode('rgb', true).hex);
      }

      const mesh = Create.delaunay(disk);
      const tris = mesh.delaunay() as Group[];
      form.strokeOnly('rgba(160,190,255,0.22)', 1).polygons(tris);

      for (let i = 0; i < disk.length; i++) {
        const fresh = Math.max(0, 1 - (disk.length - i) / 30);
        form.fillOnly(colours[i]!).point(disk[i]!, radius * (0.2 + 0.2 * fresh), 'circle');
      }
      const last = disk[disk.length - 1];
      if (last && !disk.done) form.strokeOnly('#fff', 1.5).point(last, radius * 0.75, 'circle');
      stage.info(`radius ${radius}  points ${disk.length}  triangles ${tris.length}  ${disk.done ? 'done: no active samples remain' : 'sampling'}`);
    },
  });

  space.bindMouse().bindTouch().play();

  stage.slider('Radius', { min: 8, max: 40, step: 1, value: radius, onInput: (v) => { radius = v; restart(); } });
  stage.slider('Points per frame', { min: 1, max: 20, step: 1, value: perFrame, onInput: (v) => (perFrame = v) });
  stage.button('Restart', { onClick: restart });
  stage.say(stage.preview ? 'PoissonDisk.sample, Create.delaunay' : 'new PoissonDisk().setup(bound, r) → sample(n) each frame → Create.delaunay');
  return stage.dispose;
};

export default mount;
