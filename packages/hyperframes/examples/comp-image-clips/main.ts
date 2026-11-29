// Image clips: pictures painted on a canvas, served to the composition as assets/*.png
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

function paint(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): string {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 540;
  draw(c.getContext('2d')!, c.width, c.height);
  return c.toDataURL('image/png');
}

const dusk = () =>
  paint((g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2a1458');
    sky.addColorStop(0.6, '#e8467c');
    sky.addColorStop(1, '#ffb35a');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd98a';
    g.beginPath();
    g.arc(w * 0.68, h * 0.55, 120, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1b0f3a';
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) g.lineTo(x, h * (0.78 + i * 0.07) - Math.sin(x / 90 + i * 2) * (40 - i * 8));
      g.lineTo(w, h);
      g.fill();
      g.globalAlpha = 0.85;
    }
    g.globalAlpha = 1;
  });

const grid = () =>
  paint((g, w, h) => {
    g.fillStyle = '#07243a';
    g.fillRect(0, 0, w, h);
    const hues = [190, 160, 40, 330];
    for (let y = 0; y < 6; y++)
      for (let x = 0; x < 10; x++) {
        g.strokeStyle = `hsl(${hues[(x + y) % 4]} 90% ${50 + ((x * y) % 3) * 8}%)`;
        g.lineWidth = 10;
        g.beginPath();
        g.arc(48 + x * 96, 45 + y * 90, 14 + ((x * 7 + y * 3) % 5) * 7, 0, Math.PI * 2);
        g.stroke();
      }
  });

const waves = () =>
  paint((g, w, h) => {
    g.fillStyle = '#10301f';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = `hsl(${120 + i * 14} 80% ${45 + i * 3}%)`;
      g.lineWidth = 22;
      g.beginPath();
      for (let x = 0; x <= w; x += 12) g.lineTo(x, 60 + i * 52 + Math.sin(x / 70 + i) * 28);
      g.stroke();
    }
  });

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/dusk.png': dusk(), 'assets/grid.png': grid(), 'assets/waves.png': waves() } });
  if (!ctx.preview) stage.say('<img class="clip"> for each picture; an image defaults to 3 s');
  return stage.dispose;
};

export default mount;
