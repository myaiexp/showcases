// Item: blendMode composites a moving disc over a gradient backdrop, twelve modes at once
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const MODES = ['multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'luminosity'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each tile is a group with a rainbow backdrop and a disc whose blendMode is the name shown. A group is isolated, so a disc blends only with its own backdrop.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { Path, Group, Color, PointText } = paper;
    const discs: paper.Path[] = [];
    MODES.forEach((mode, i) => {
      const x = 12 + (i % 4) * 136;
      const y = 10 + Math.floor(i / 4) * 128;
      const back = new Path.Rectangle({ point: [x, y], size: [124, 100], radius: 8 });
      back.fillColor = new Color({ gradient: { stops: ['#ff5f6d', '#ffd36e', '#5bff9a', '#5b8cff', '#c77dff'], radial: false }, origin: [x, y], destination: [x + 124, y] });
      const disc = new Path.Circle({ center: [x + 62, y + 50], radius: 36, fillColor: new Color('#ffb3d9') });
      disc.blendMode = mode;
      discs.push(disc);
      const label = new PointText({ point: [x + 62, y + 116], content: mode, justification: 'center', fontFamily: 'Inter', fontSize: 12, fillColor: new Color('#cbd3e6') });
      const group = new Group({ children: [back, disc] });
      group.isolated = true;
      label.bringToFront();
    });
    scope.view.onFrame = (event: { time: number }) => {
      discs.forEach((d, i) => {
        const x = 12 + (i % 4) * 136 + 62 + Math.cos(event.time + i) * 14;
        d.position = new paper.Point(x, d.position.y);
      });
    };
  });
  return stage.dispose;
};

export default mount;
