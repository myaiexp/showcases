// computeTimeline(text, font, timing): the schedule as numbers, with no engine and no canvas
import { computeTimeline, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['Hello', 'Good morning', 'ink', 'handwriting'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The readout is computeTimeline(text, caveat), run on every keystroke. The engine above just draws the same text.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '48px' : '90px';

  const engine = stage.own(
    new TegakiEngine(box, { text: WORDS[0], font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 } }),
  );

  // No engine needed: the same call a video renderer would make to size its output.
  function readout(text: string): void {
    const { totalDuration, entries } = computeTimeline(text, caveat);
    const rows = entries
      .filter((e) => e.char.trim())
      .map((e) => `${e.char.padEnd(2)} offset ${e.offset.toFixed(2)}s  duration ${e.duration.toFixed(2)}s`);
    stage.info(`totalDuration ${totalDuration.toFixed(2)}s\n${rows.join('\n')}`);
    stage.say(`computeTimeline('${text}', caveat).totalDuration = ${totalDuration.toFixed(2)}s`);
  }

  function show(text: string): void {
    engine.update({ text });
    readout(text);
  }

  stage.text('text', { value: WORDS[0]!, onChange: show });
  readout(WORDS[0]!);
  // Cards have no input: cycle through sample words instead.
  if (stage.preview) stage.every(3200, (i) => show(WORDS[(i + 1) % WORDS.length]!));

  return stage.dispose;
};

export default mount;
