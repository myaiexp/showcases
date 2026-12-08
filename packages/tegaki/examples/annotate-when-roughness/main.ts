// annotatePlugin when ('after' vs 'each') and roughness, in two panes
import { annotatePlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: "Top: marks wait for the whole text. Bottom: each word is underlined the moment it's done, and the writing pauses while the pen marks it." });
  let roughness = 0.5;
  const rows = [{ when: 'after' as const }, { when: 'each' as const }].map(({ when }) => {
    const box = stage.pane({ label: `when: '${when}'` });
    box.style.fontSize = stage.preview ? '30px' : '58px';
    const plugins = () => [annotatePlugin({ mark: 'underline', target: 'words', when, roughness })];
    const engine = stage.own(new TegakiEngine(box, { text: 'one two three', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 }, plugins: plugins() }));
    return () => engine.update({ plugins: plugins() });
  });

  stage.slider('roughness', {
    min: 0,
    max: 1,
    step: 0.05,
    value: roughness,
    onInput: (v) => {
      roughness = v;
      for (const apply of rows) apply();
    },
  });

  stage.say("annotatePlugin({ mark: 'underline', target: 'words', when })");
  return stage.dispose;
};

export default mount;
