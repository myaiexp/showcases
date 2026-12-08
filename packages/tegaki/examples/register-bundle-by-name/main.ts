// registerBundle(bundle) lets engines name their font with a string instead of passing the bundle
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import italianno from 'tegaki/fonts/italianno';
import parisienne from 'tegaki/fonts/parisienne';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Registered once, by the font's own name; every engine on the page can now use it.
TegakiEngine.registerBundle(caveat);
TegakiEngine.registerBundle(italianno);
TegakiEngine.registerBundle(parisienne);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  for (const name of ['Caveat', 'Italianno', 'Parisienne']) {
    const container = stage.pane({ label: `font: '${name}'` });
    container.style.fontSize = stage.preview ? '32px' : '60px';
    stage.own(
      new TegakiEngine(container, {
        text: `Written in ${name}`,
        font: name, // resolved from the registry
        time: { mode: 'uncontrolled', loop: true },
      }),
    );
  }
  stage.say("registerBundle(bundle), then new TegakiEngine(el, { font: 'Caveat' })");
  return stage.dispose;
};

export default mount;
