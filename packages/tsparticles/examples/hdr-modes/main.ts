// hdr.enable with a mode and peakNits, falling back to SDR on ordinary displays
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: 'Modes: standard, natural, vivid, cinematic, dynamic. Needs an HDR display to look different.',
  });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    hdr: { enable: true, mode: 'vivid', peakNits: 1000 },
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: ['#ff2d55', '#ffd60a', '#30d158', '#0a84ff'] } } },
      size: { value: { min: 4, max: 10 } },
      move: { enable: true, speed: 1.2 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const modes = ['standard', 'natural', 'vivid', 'cinematic', 'dynamic'] as const;
  const use = (m: (typeof modes)[number]): void => {
    container.options.hdr.mode = m;
    void container.refresh().then(() => stage.say(`hdr.mode: '${m}'`));
  };
  stage.select('mode', { options: modes.map((m) => ({ value: m, label: m })), value: 'vivid', onChange: use });

  stage.say("hdr: { enable: true, mode: 'vivid', peakNits: 1000 }");
  return stage.dispose;
};

export default mount;
