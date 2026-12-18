// swiper: touch slider with hardware-accelerated transitions, 3D effects and modules
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Swiper',
  npm: 'swiper',
  tagline:
    'The touch slider: swipe through slides with real momentum, then add pagination, autoplay, thumbnails, zoom, virtual slides or 3D effects as modules.',
  about:
    'Swiper turns a .swiper > .swiper-wrapper > .swiper-slide tree into a slider you can drag, flick and snap, with the same feel on touch and mouse. The core handles layout (slidesPerView, spaceBetween, centered slides, groups, loop, rewind, breakpoints), touch physics (resistance, short and long swipes, thresholds) and an event for every step. Everything else is a module you install: navigation arrows, pagination bullets, a draggable scrollbar, autoplay, free-mode momentum, multi-row grids, parallax, zoom, keyboard and mousewheel control, virtual slides for thousands of items, thumbs and controller pairs, hash and history navigation, accessibility, and six transition effects (fade, cube, coverflow, flip, cards and the fully configurable creative effect). Swiper Element wraps the same API as the <swiper-container> web component. Every picture here is painted in code; nothing is fetched.',
  category: 'Layout/UI',
  homepage: 'https://swiperjs.com',
  docsUrl: 'https://swiperjs.com/swiper-api',
  repo: 'https://github.com/nolimits4web/Swiper',
  added: '2026-12-08',
  // The Highlights open on what Swiper can do in a real interface.
  lead: [
    'coverflow-gallery',
    'card-stack',
    'parallax-hero',
    'story-player',
    'photo-viewer',
    'product-shelf',
    'vertical-feed',
    'logo-marquee',
    'app-onboarding',
  ],
  // Highlights first, then the swiperjs.com order: Get Started, then the Swiper API page
  // (parameters, methods, events, each module in its own order, custom build), then the
  // Swiper Element page.
  sections: [
    'Highlights',
    'Getting Started',
    'Parameters',
    'Methods & Properties',
    'Events',
    'Navigation',
    'Pagination',
    'Scrollbar',
    'Autoplay',
    'Free Mode',
    'Grid',
    'Manipulation',
    'Parallax',
    'Lazy Loading',
    'Fade Effect',
    'Coverflow Effect',
    'Flip Effect',
    'Cube Effect',
    'Cards Effect',
    'Creative Effect',
    'Thumbs',
    'Zoom',
    'Keyboard Control',
    'Mousewheel Control',
    'Virtual Slides',
    'Hash Navigation',
    'History Navigation',
    'Controller',
    'Accessibility',
    'Custom Build',
    'Swiper Element',
  ],
});
