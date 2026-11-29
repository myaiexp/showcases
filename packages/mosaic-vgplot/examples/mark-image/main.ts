// image marks whose src values are SVG data URLs built here
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A 40px disc painted on a canvas and exported as a PNG data URL
const disc = (fill: string): string => {
  const c = document.createElement('canvas');
  c.width = c.height = 40;
  const g = c.getContext('2d')!;
  g.beginPath();
  g.arc(20, 20, 18, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = '#fff';
  g.stroke();
  return c.toDataURL();
};

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;

  const rows = [
    { x: 40, y: 3700, src: disc('#4363d8') },
    { x: 48, y: 3730, src: disc('#f58231') },
    { x: 47, y: 5070, src: disc('#3cb44b') },
  ];
  const plot = vg.plot(
    vg.image(rows, { x: 'x', y: 'y', src: 'src', width: 36, height: 36 }),
    vg.xDomain([34, 54]),
    vg.yDomain([3000, 5600]),
    vg.grid(true),
    vg.xLabel('bill length (mm)'),
    vg.yLabel('body mass (g)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
