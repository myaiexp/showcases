// Sealed player: sandbox-origin="opaque" plays the film but closes the iframe to the page
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  // Opaque drops allow-same-origin: the player adds the runtime itself and talks by postMessage.
  const player = await stage.play(composition, { attrs: { 'sandbox-origin': 'opaque' } });

  stage.listen(player, 'ready', (e) => {
    let reach: string;
    try {
      reach = player.iframeElement.contentDocument ? 'contentDocument readable' : 'contentDocument is null';
    } catch (err) {
      reach = `contentDocument throws (${(err as Error).name})`;
    }
    stage.say(`ready, ${e.detail.duration} s · ${reach} · events and controls still work`);
  });
  return stage.dispose;
};

export default mount;
