// dotLottie web player: Lottie and .lottie animations with themes, slots and state machines
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'dotLottie',
  npm: '@lottiefiles/dotlottie-web',
  tagline:
    'The LottieFiles player for the web: Lottie JSON and .lottie files rendered by a WASM engine, with themes, slots and interactive state machines.',
  about:
    'dotlottie-web draws Lottie animations onto a canvas with ThorVG compiled to WebAssembly (a CPU renderer, plus WebGL2 and WebGPU builds). It plays Lottie JSON and the .lottie archive, which packs several animations, themes, state machines and images behind one manifest. Playback is a method call away: speed, direction, loops, segments, markers, frame tweens. Themes and slots restyle colours, gradients, numbers, positions and text at runtime; state machines turn an animation into a control that reacts to pointer input and app inputs. A DotLottieWorker runs the same API off the main thread. Here every animation is either one of the player repo’s own fixtures, or written in code as Lottie JSON and zipped into a .lottie in the page.',
  category: 'Animation',
  homepage: 'https://docs.lottiefiles.com/en/runtimes/distributions/js',
  docsUrl: 'https://docs.lottiefiles.com/en/runtimes/distributions/js/v0.x',
  repo: 'https://github.com/LottieFiles/dotlottie-web',
  added: '2026-11-29',
  // The Highlights open on the interactive and runtime-built side of the player.
  lead: [
    'star-rating',
    'dotlottie-built-in-code',
    'mood-slider',
    'theme-carousel',
    'generative-bloom',
    'marker-timeline',
    'animation-wall',
    'live-slots',
  ],
  // Highlights first, then the JS player docs' order (getting started, core concepts, state
  // machines, advanced), then the format chapters (dotLottie files, Lottie JSON).
  sections: [
    'Highlights',
    'Getting started',
    'Loading animations',
    'Playback',
    'Events',
    'Layout and rendering',
    'Themes',
    'Slots',
    'Multi-animation',
    'State machines',
    'Performance',
    'dotLottie files',
    'Lottie JSON',
    'Text and fonts',
  ],
});
