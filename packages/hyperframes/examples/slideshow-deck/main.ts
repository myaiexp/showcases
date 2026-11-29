// Slideshow deck: <hyperframes-slideshow> steps through scenes, stopping at each reveal
import '@hyperframes/player/slideshow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

// The deck: slides name scene compositions; fragments are film times where a slide stops.
const manifest = {
  version: 1,
  slides: [
    { sceneId: 'title', notes: 'Open with the decision we need today.' },
    { sceneId: 'points', fragments: [3.0, 4.0], notes: 'One point per click; land each before moving on.' },
    { sceneId: 'close', notes: 'Leave five minutes.' },
  ],
};

interface Deck extends HTMLElement {
  controller: { next(): void; counter: { index: number; total: number } } | null;
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Use the deck’s arrows (or ← →) to step through slides and reveals.' });
  const deck = document.createElement('hyperframes-slideshow') as Deck;
  deck.style.cssText = 'display:block;position:relative;width:100%;height:100%';
  // The manifest travels as a JSON island inside the slideshow element, next to its player.
  const island = document.createElement('script');
  island.type = 'application/hyperframes-slideshow+json';
  island.textContent = JSON.stringify(manifest);
  deck.append(island);
  // Both children must be in place before the element connects: it reads them once.
  const player = await stage.play(composition, { parent: deck, paused: true, once: true });
  // The deck draws its own navigation; the player's control bar would sit under it.
  player.removeAttribute('controls');
  stage.screen.style.aspectRatio = '16 / 9';
  stage.screen.append(deck);

  // A card steps the deck on a timer, wrapping round at the end.
  if (stage.preview) {
    stage.every(1800, () => {
      const c = deck.controller;
      if (!c) return;
      if (c.counter.index >= c.counter.total - 1) (deck.controller as unknown as { goToSlide?(i: number): void }).goToSlide?.(0);
      else c.next();
    });
  }
  return stage.dispose;
};

export default mount;
