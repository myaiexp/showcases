// boilPlugin.presets: Cartoon, Nervous and Sketchy, three kinds of hand-drawn shimmer
import { boilPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Each glyph boils its own way, from the engine seed. The Nervous preset is a fast fine jitter; Cartoon and Sketchy wander wider.' });
  const names = Object.keys(boilPlugin.presets);

  for (const name of names) {
    const box = stage.pane({ label: `boilPlugin ${name}` });
    box.style.fontSize = stage.preview ? '30px' : '62px';
    stage.own(
      new TegakiEngine(box, {
        text: 'boiling line',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 1.5 },
        plugins: [boilPlugin(boilPlugin.presets[name])],
      }),
    );
  }

  stage.info(names.map((name) => `${name}: ${JSON.stringify(boilPlugin.presets[name])}`).join('\n'));
  if (!stage.preview) stage.say('boilPlugin(boilPlugin.presets.Cartoon)');
  return stage.dispose;
};

export default mount;
