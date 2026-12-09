// The polygon mask places particles along an SVG path and lets them jitter on it
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** A heart drawn in a 100 × 100 box. */
const HEART =
  'M50 88 C20 65 5 45 5 28 C5 14 16 5 28 5 C38 5 46 11 50 19 C54 11 62 5 72 5 C84 5 95 14 95 28 C95 45 80 65 50 88 Z';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Hover the outline to push the beads apart.' });

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#12060d' },
        // The polygon mask plugin reads its options from `polygon`.
        polygon: {
          enable: true,
          // An inline SVG path (with its viewBox size) instead of a `url` to fetch.
          data: { path: HEART, size: { width: 100, height: 100 } },
          // inline: particles sit on the outline itself, spaced evenly along it.
          type: 'inline',
          inline: { arrangement: 'equidistant' },
          // Each particle wanders, but never more than `radius` px from its spot on the line.
          move: { type: 'radius', radius: 6 },
          scale: stage.preview ? 1.7 : 3.6,
          position: { x: 50, y: 52 },
          draw: { enable: true, stroke: { color: '#ff4d8d', width: 0.6, opacity: 0.25 } },
        },
        particles: {
          number: { value: stage.preview ? 60 : 110 },
          paint: { fill: { enable: true, color: { value: ['#ff4d8d', '#ff9ec4', '#ffd1e3'] } } },
          size: { value: { min: 1.5, max: 3.5 } },
          // Neighbours on the outline link up into a glowing chain.
          links: { enable: true, distance: stage.preview ? 22 : 40, color: '#ff4d8d', opacity: 0.5 },
          // The polygon's move.radius is enforced in its bounce hook, so this must be 'bounce'.
          move: { enable: true, speed: 0.8, outModes: 'bounce' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'bubble' } },
          modes: { bubble: { distance: 70, size: 7, duration: 0.6, opacity: 1 } },
        },
      },
    }),
  );

  if (stage.preview) stage.ghost.wander(0.7);
  stage.say("polygon: { type: 'inline', data: { path } }");
  return stage.dispose;
};

export default mount;
