// HyperFrames: HTML compositions as seekable videos, played in the page by <hyperframes-player>
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'HyperFrames',
  npm: '@hyperframes/player',
  tagline:
    'Videos written as HTML: timed clips, GSAP timelines and WebGL shader transitions, played and scrubbed in the page by <hyperframes-player>.',
  about:
    "HeyGen's HyperFrames treats an HTML page as a video. A composition is a sized root with data-start, data-duration and data-track-index on its clips, plus one paused GSAP timeline registered on window.__timelines; the runtime then owns the playhead and can seek to any frame, which is what lets the CLI render the same file to MP4 frame by frame. Compositions nest (inline or by file), take typed variables, and can be driven by CSS animations, the Web Animations API, anime.js, three.js or d3 instead of GSAP. Here every example is a composition.html played by @hyperframes/player in the page, with @hyperframes/shader-transitions for the WebGL transitions and @hyperframes/sdk for editing compositions from code. Rendering to MP4 needs Chrome and FFmpeg on a server, so it stays out; the libraries the docs load from jsDelivr are swapped for bundled copies, so nothing is fetched.",
  category: 'Animation',
  homepage: 'https://hyperframes.heygen.com',
  docsUrl: 'https://hyperframes.heygen.com/introduction',
  repo: 'https://github.com/heygen-com/hyperframes',
  added: '2026-11-29',
  // The Highlights open on finished films rather than the composition basics.
  lead: [
    'launch-teaser',
    'product-turntable',
    'pricing-cards',
    'kinetic-captions',
    'chart-race',
    'news-lower-third',
    'code-typing',
    'logo-draw',
    'vertical-story',
  ],
  // Highlights first, then the developer docs' order: composition, design and animation; the
  // composition reference; images, sound and footage; the packages (shader transitions, player,
  // slideshow); the SDK.
  sections: [
    'Highlights',
    'Compositions',
    'Variables',
    'GSAP animation',
    'Frame adapters',
    'Effects',
    'Media',
    'Shader transitions',
    'Player',
    'Slideshow',
    'SDK',
  ],
});
