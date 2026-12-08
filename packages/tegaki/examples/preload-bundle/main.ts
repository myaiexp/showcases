// TegakiEngine.preload(bundle) resolves once the font faces and shaper are ready
import { TegakiEngine } from 'tegaki/core';
import amiri from 'tegaki/fonts/amiri';
import atma from 'tegaki/fonts/atma';
import italianno from 'tegaki/fonts/italianno';
import tillana from 'tegaki/fonts/tillana';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const FONTS = [
  { label: 'italianno', bundle: italianno, text: 'Ready first' },
  { label: 'amiri', bundle: amiri, text: 'مرحبا بالعالم' },
  { label: 'tillana', bundle: tillana, text: 'नमस्ते दुनिया' },
  { label: 'atma', bundle: atma, text: 'হ্যালো বিশ্ব' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'After the first run a font is cached, so its second preload is instant.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '40px' : '80px';
  let engine: TegakiEngine | null = null;
  let token = 0;

  const show = async (i: number): Promise<void> => {
    const { bundle, text, label } = FONTS[i]!;
    const mine = ++token;
    stage.say(`await TegakiEngine.preload(${label})`);
    const t0 = performance.now();
    await TegakiEngine.preload(bundle); // never rejects
    if (mine !== token || stage.disposed) return;
    stage.info(`preload(${label}) took ${Math.round(performance.now() - t0)} ms, then the engine drew its first frame complete`);
    engine?.destroy();
    engine = stage.own(new TegakiEngine(container, { text, font: bundle, time: { mode: 'uncontrolled', loop: true } }));
    stage.say(`preload(${label}) done: new TegakiEngine(el, { font: ${label} })`);
  };

  const picker = stage.select('font', {
    options: FONTS.map((f, i) => ({ value: i, label: f.label })),
    value: 0,
    onChange: (i) => void show(i),
  });
  void show(0);
  stage.every(4500, (i) => {
    picker?.set((i + 1) % FONTS.length);
    void show((i + 1) % FONTS.length);
  });
  return stage.dispose;
};

export default mount;
