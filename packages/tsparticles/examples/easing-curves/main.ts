// The registered easing curves drawn from the engine, with a dot riding each one
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Each curve is pluginManager.getEasing(name) sampled from 0 to 1; the dot rides it.',
  });
  // Names registered by the easing plugins that @tsparticles/all loads.
  const names = [
    'ease-out-quad',
    'ease-in-out-cubic',
    'ease-out-back',
    'ease-out-bounce',
    'ease-out-elastic',
    'ease-in-out-sine',
    'ease-out-expo',
    'ease-in-out-smoothstep',
  ];
  const shown = stage.preview ? names.slice(0, 4) : names;
  const cols = stage.preview ? 2 : 4;
  const rows = Math.ceil(shown.length / cols);

  const canvas = document.createElement('canvas');
  canvas.width = stage.width;
  canvas.height = stage.height;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);
  const g = canvas.getContext('2d');
  if (!g) return stage.dispose;

  const cw = canvas.width / cols;
  const ch = (canvas.height - (stage.preview ? 22 : 0)) / rows; // cards keep a strip for the caption
  const pad = 18;
  stage.frame((t) => {
    g.clearRect(0, 0, canvas.width, canvas.height);
    const phase = (t / 2200) % 1; // 0..1, the input to every curve
    shown.forEach((name, i) => {
      const fn = tsParticles.pluginManager.getEasing(name); // (value in 0..1) => eased value
      const x0 = (i % cols) * cw + pad;
      const y0 = Math.floor(i / cols) * ch + pad;
      const w = cw - pad * 2;
      const h = ch - pad * 2.4;
      g.strokeStyle = '#334155';
      g.strokeRect(x0, y0, w, h);
      g.strokeStyle = '#7dd3fc';
      g.beginPath();
      for (let s = 0; s <= 60; s++) {
        const px = x0 + (s / 60) * w;
        const py = y0 + h - fn(s / 60) * h;
        if (s === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
      g.fillStyle = '#fda4af';
      g.beginPath();
      g.arc(x0 + phase * w, y0 + h - fn(phase) * h, 4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#94a3b8';
      g.font = '10px ui-monospace, monospace';
      g.fillText(name, x0, y0 + h + 12);
    });
  });
  stage.say('pluginManager.getEasing(name)');
  return stage.dispose;
};

export default mount;
