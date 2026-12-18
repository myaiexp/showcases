// The choreography: four scroll-synced timelines on the whole story, plus two observers per step
import { createTimeline, onScroll, splitText, stagger, svg } from 'animejs';
import type { Metrics, Story } from './story.ts';

// The six steps sit at scroll progress 0, .2, .4, .6, .8 and 1, so every keyframe list
// below has six values: keyframes are spread evenly over a timeline, one per step.
const SKY = ['#5b9bd1', '#5593cb', '#3b6a9b', '#05070f', '#141a3d', '#69a8dc'];
const MOON_X = [-215, -122, -62, -3, 11, 200];
const MOON_Y = [14, 9, 4, 0, -3, -12];

/** Scroll thresholds that span the whole story: progress 0 at the top, 1 at the bottom. */
const WHOLE = (story: Story) => ({
  container: story.scroller,
  target: story.track,
  enter: 'top top',
  leave: 'bottom bottom',
});

export function buildChoreo(story: Story, m: Metrics, onActive: (i: number) => void): void {
  const { panel: p } = story;
  const whole = WHOLE(story);
  const base = { duration: 1000, ease: 'linear' } as const;

  // 1. sync: true. The Moon, its outline, the diamond-ring glint and the progress bar are
  //    welded to the scroll position: one pixel of scroll is one pixel of motion.
  createTimeline({ defaults: base, autoplay: onScroll({ ...whole, sync: true }) })
    .add(p.moon, { x: MOON_X, y: MOON_Y }, 0)
    .add(p.bar, { scaleX: [0, 0.2, 0.4, 0.6, 0.8, 1] }, 0)
    .add(p.glint, { opacity: [{ to: 0, duration: 760 }, { to: 1, duration: 60, ease: 'outQuad' }, { to: 0, duration: 180, ease: 'inQuad' }] }, 0);

  // 2. sync: 0.12. The sky, stars, bloom and corona trail the scroll: the closer to 0, the
  //    longer they take to catch up, so the light seems to move on its own time.
  const drawn = svg.createDrawable(p.corona);
  createTimeline({ defaults: base, autoplay: onScroll({ ...whole, sync: 0.12 }) })
    .add(p.root, { backgroundColor: SKY }, 0)
    .add(p.stars, { opacity: [0, 0, 0.15, 1, 0.55, 0] }, 0)
    .add(p.bloom, { opacity: [0.85, 0.8, 0.5, 0, 0.35, 0.85], scale: [1, 1, 0.9, 0.7, 0.9, 1] }, 0)
    .add(p.glow, { opacity: [0, 0, 0, 1, 0.45, 0], scale: [0.8, 0.8, 0.8, 1, 0.9, 0.8] }, 0)
    .add(drawn, { draw: ['0 0', '0 0', '0 0', '0 1', '0.35 1', '1 1'], opacity: [0, 0, 0, 1, 0.7, 0] }, 0);

  // 3. sync: 'outQuad'. The alignment diagram is eased: its rays draw in over the first
  //    stretch of the scroll, then it dims out of the way.
  const rays = svg.createDrawable(p.rays);
  createTimeline({ defaults: base, autoplay: onScroll({ ...whole, sync: 'outQuad' }) })
    .add(rays, { draw: ['0 0', '0 1', '0 1', '0 1', '0 1', '0 1'] }, 0)
    .add(p.diagram, { opacity: [1, 1, 0.5, 0.18, 0.18, 0.18] }, 0);

  // 4. sync: 'inOutCirc'. The 360-degree sunset on the horizon swells and sinks late.
  createTimeline({ defaults: base, autoplay: onScroll({ ...whole, sync: 'inOutCirc' }) })
    .add(p.horizon, { opacity: [0, 0, 0, 0.95, 0.5, 0] }, 0);

  // Twinkle: a plain looping animation, not tied to scroll.
  createTimeline({ loop: true, alternate: true, defaults: { ease: 'inOutSine', duration: 1600 } })
    .add(p.twinkle, { scale: [1, 1.9], delay: stagger(260, { from: 'random' }) }, 0);

  // Per step: a reveal that plays on enter and reverses on leave, and a focus observer.
  story.steps.forEach((step, i) => {
    // Each step has its own enter line: later steps wait until they are higher in the
    // region, the first is already there. Leave is the step's bottom passing the top.
    const enterAt = m.visTop + m.visHeight * (0.92 - i * 0.04);
    const enter = { target: 'start', container: enterAt } as const;
    const leave = { target: 'end', container: m.visTop } as const;
    const split = splitText(step.title, { lines: { wrap: 'clip' } });

    createTimeline({
      defaults: { ease: 'outExpo' },
      autoplay: onScroll({ container: story.scroller, target: step.el, enter, leave, sync: 'play reverse' }),
    })
      .add(step.kicker, { opacity: [0, 1], x: [-14, 0], duration: 700 }, 0)
      .add(split.lines, { y: ['110%', '0%'], duration: 950, delay: stagger(110) }, 100)
      .add(step.rule, { scaleX: [0, 1], duration: 900 }, 320)
      .add(step.body, { opacity: [0, 1], y: [20, 0], duration: 850 }, 440);

    // The step is "current" while the middle of the text region is inside it.
    const mid = m.visTop + m.visHeight / 2;
    onScroll({
      container: story.scroller,
      target: step.el,
      enter: { target: 'start', container: mid },
      leave: { target: 'end', container: mid },
      onEnter: () => onActive(i),
    });
  });
}

