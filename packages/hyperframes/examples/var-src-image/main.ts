// Image variable: data-var-src swaps a picture painted on a canvas, chosen with a select
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

type Draw = (g: CanvasRenderingContext2D) => void;

/** A 400 × 400 picture as a data: URL (the runtime accepts data:image/ values for data-var-src). */
function paint(bg: string, draw: Draw): string {
  const c = document.createElement('canvas');
  c.width = c.height = 400;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 400, 400);
  draw(g);
  return c.toDataURL('image/png');
}

const orbit = () =>
  paint('#0b2a4a', (g) => {
    g.strokeStyle = '#2bd9ff';
    g.lineWidth = 16;
    for (const r of [60, 110, 160]) {
      g.beginPath();
      g.arc(200, 200, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(310, 130, 26, 0, Math.PI * 2);
    g.fill();
  });

const bolt = () =>
  paint('#3a2200', (g) => {
    g.fillStyle = '#ffd60a';
    g.beginPath();
    g.moveTo(230, 30);
    g.lineTo(110, 220);
    g.lineTo(190, 220);
    g.lineTo(150, 370);
    g.lineTo(300, 160);
    g.lineTo(220, 160);
    g.closePath();
    g.fill();
  });

const bloom = () =>
  paint('#3a0f2e', (g) => {
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(200, 200);
      g.rotate((i * Math.PI) / 4);
      g.fillStyle = i % 2 ? '#ff6b9a' : '#ffa8c5';
      g.beginPath();
      g.ellipse(0, -100, 44, 96, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#ffd60a';
    g.beginPath();
    g.arc(200, 200, 42, 0, Math.PI * 2);
    g.fill();
  });

const BRANDS = { Orbit: ['Orbit', '#2bd9ff', orbit], Volt: ['Volt', '#ffd60a', bolt], Bloom: ['Bloom', '#ff6b9a', bloom] } as const;
type Name = keyof typeof BRANDS;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const pictures = { Orbit: orbit(), Volt: bolt(), Bloom: bloom() };
  const play = (name: Name) => {
    const [brand, accent] = BRANDS[name];
    const values = `<script>window.__hfVariables = ${JSON.stringify({ brand, accent, logo: pictures[name] })};</script>`;
    // assets/mark.png is the placeholder the img starts with; the variable replaces it.
    return stage.play(composition.replace('<script src', `${values}<script src`), { files: { 'assets/mark.png': pictures.Orbit } });
  };
  select(stage, 'Brand', Object.keys(BRANDS) as Name[], (n) => void play(n));
  if (!ctx.preview) stage.say('the logo is a variable: an image painted on a canvas, passed as a data: URL');
  await play('Orbit');
  return stage.dispose;
};

export default mount;
