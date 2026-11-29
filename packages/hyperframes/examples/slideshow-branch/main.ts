// Slideshow branch: a hotspot on the market slide opens a detail sequence; Back returns
import '@hyperframes/player/slideshow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const manifest = {
  version: 1,
  // The main line: three slides, in order.
  slides: [
    { sceneId: 'hook' },
    {
      sceneId: 'market',
      // A hotspot names a slide sequence to enter; the deck shows it as a button.
      hotspots: [{ id: 'sizing', label: 'How we sized it', target: 'method' }],
      notes: 'Open the sizing detail only if someone asks.',
    },
    { sceneId: 'ask' },
  ],
  // Optional detours: never reached by Next from the main line.
  slideSequences: [{ id: 'method', label: 'Sizing method', slides: [{ sceneId: 'method' }] }],
};

interface Deck extends HTMLElement {
  controller: {
    next(): void;
    goToSlide?(i: number): void;
    enterBranch?(id: string): void;
    back?(): void;
    breadcrumb: { id: string; label: string }[];
  } | null;
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'On slide two, click “How we sized it”; Back returns to the slide that held it.' });
  const deck = document.createElement('hyperframes-slideshow') as Deck;
  deck.style.cssText = 'display:block;position:relative;width:100%;height:100%';
  const island = document.createElement('script');
  island.type = 'application/hyperframes-slideshow+json';
  island.textContent = JSON.stringify(manifest);
  deck.append(island);
  const player = await stage.play(composition, { parent: deck, paused: true, once: true });
  // The deck draws its own navigation; the player's control bar would sit under it.
  player.removeAttribute('controls');
  stage.screen.style.aspectRatio = '16 / 9';
  stage.screen.append(deck);

  // A card walks the route: next to the market slide, into the branch, back, and round again.
  if (stage.preview) {
    const route = [
      (c: NonNullable<Deck['controller']>) => c.next(),
      (c: NonNullable<Deck['controller']>) => c.enterBranch?.('method'),
      (c: NonNullable<Deck['controller']>) => c.back?.(),
      (c: NonNullable<Deck['controller']>) => c.goToSlide?.(0),
    ];
    let i = 0;
    stage.every(2200, () => {
      const c = deck.controller;
      if (!c) return;
      route[i++ % route.length]!(c);
      stage.say(c.breadcrumb.map((b) => b.label).join(' › ') || 'main');
    });
  }
  return stage.dispose;
};

export default mount;
