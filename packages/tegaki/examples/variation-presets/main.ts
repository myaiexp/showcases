// variationPlugin.presets: Subtle, Loose and Signature, read from the factory and passed back as options
import { TegakiEngine, variationPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Each preset lists only the options it changes. Pass it to the factory and the rest stay at their defaults.' });
  // The factory carries its presets: { Subtle: {...}, Loose: {...}, Signature: {...} }.
  const names = Object.keys(variationPlugin.presets);
  const all = [{ label: 'amount 0', plugins: [variationPlugin({ amount: 0 })] }, ...names.map((name) => ({ label: name, plugins: [variationPlugin(variationPlugin.presets[name])] }))];
  // A card has room for two rows: the plain font and the loosest preset.
  const rows = stage.preview ? [all[0]!, all[3]!] : all;

  for (const { label, plugins } of rows) {
    const box = stage.pane({ label });
    box.style.fontSize = stage.preview ? '30px' : '52px';
    stage.own(
      new TegakiEngine(box, {
        text: 'handwriting never repeats',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
        plugins,
      }),
    );
  }

  stage.info(names.map((name) => `${name}: ${JSON.stringify(variationPlugin.presets[name])}`).join('\n'));
  stage.say('variationPlugin.presets.Signature');
  return stage.dispose;
};

export default mount;
