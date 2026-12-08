// One engine writes a greeting in eight scripts, swapping text and font bundle after each
import { TegakiEngine, taperPlugin, type TegakiBundle } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Script {
  name: string;
  text: string;
  font: () => Promise<{ default: TegakiBundle }>;
  rtl?: boolean;
}

// Each bundle is imported only when its turn comes: the CJK ones carry thousands of glyphs.
const SCRIPTS: Script[] = [
  { name: 'Latin · Caveat', text: 'Hello there', font: async () => ({ default: caveat }) },
  { name: 'Japanese · Klee One', text: 'こんにちは', font: () => import('tegaki/fonts/klee-one') },
  { name: 'Arabic · Amiri', text: 'مرحبا بالعالم', font: () => import('tegaki/fonts/amiri'), rtl: true },
  { name: 'Devanagari · Tillana', text: 'नमस्ते दुनिया', font: () => import('tegaki/fonts/tillana') },
  { name: 'Korean · Nanum Pen Script', text: '반갑습니다', font: () => import('tegaki/fonts/nanum-pen-script') },
  { name: 'Hebrew · Suez One', text: 'שלום עולם', font: () => import('tegaki/fonts/suez-one'), rtl: true },
  { name: 'Bengali · Atma', text: 'নমস্কার', font: () => import('tegaki/fonts/atma') },
  { name: 'Chinese · LXGW WenKai', text: '你好世界', font: () => import('tegaki/fonts/lxgw-wenkai') },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each greeting is written in its own script’s stroke order, shaped by harfbuzz.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '50px' : '96px';
  container.style.textAlign = 'center';

  // Cards skip the 5 MB Chinese bundle; the full view writes all eight.
  const scripts = stage.preview ? SCRIPTS.slice(0, -1) : SCRIPTS;

  let written: () => void = () => {};
  const engine = stage.own(
    new TegakiEngine(container, {
      text: scripts[0]!.text,
      font: caveat,
      time: { mode: 'uncontrolled', speed: 1.2 },
      plugins: [taperPlugin({ startLength: 0.1, endLength: 0.25 })],
      onComplete: () => written(),
    }),
  );

  stage.play(async () => {
    for (let i = 0; ; i = (i + 1) % scripts.length) {
      const script = scripts[i]!;
      const font = (await script.font()).default;
      const done = new Promise<void>((resolve) => (written = resolve));
      // A new text and font rebuild the timeline; restart writes it from the first stroke.
      engine.update({ text: script.text, font, direction: script.rtl ? 'rtl' : 'ltr' });
      engine.restart();
      stage.say(script.name);
      await done;
      await stage.wait(1400);
    }
  });

  return stage.dispose;
};

export default mount;
