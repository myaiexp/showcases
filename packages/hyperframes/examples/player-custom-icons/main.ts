// Custom icons: slot="play-icon", "pause-icon" and "loading-mark" replace the player's glyphs
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const SVG = 'http://www.w3.org/2000/svg';

/** An <svg> glyph for a slot: one filled path, coloured by the control bar through currentColor. */
function glyph(slot: string, d: string, size = 28): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('slot', slot);
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'currentColor');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const player = await stage.play(composition);
  player.style.color = '#ffe14d';
  // Slotted elements are direct children of the player; anything left out keeps its default.
  player.append(
    glyph('play-icon', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 6 6 4-6 4z'),
    glyph('pause-icon', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM9 8h2v8H9zm4 0h2v8h-2z'),
    glyph('loading-mark', 'M12 2 15 9h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z', 78),
  );
  stage.say('play and pause are now ringed glyphs in the bar’s colour');
  if (stage.preview) {
    // Cards have no controls by default: show the bar so the new glyphs are visible.
    player.setAttribute('controls', '');
    stage.every(1500, () => (player.paused ? player.play() : player.pause()));
  }
  return stage.dispose;
};

export default mount;
