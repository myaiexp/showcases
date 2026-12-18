// Preview mode: an anime.js timeline scrolls the scroller itself, step by step, then back to the top
import { createTimeline } from 'animejs';
import type { Story } from './story.ts';

/** Drives scrollTop from a 0..1 progress. The scroll events it causes feed the observers. */
export function autoScroll(story: Story): void {
  const driver = { p: 0 };
  const { scroller } = story;
  const tl = createTimeline({
    loop: true,
    defaults: { ease: 'inOutQuad' },
    onUpdate: () => {
      scroller.scrollTop = driver.p * (scroller.scrollHeight - scroller.clientHeight);
    },
  });
  const last = story.steps.length - 1;
  for (let i = 1; i <= last; i++) {
    tl.add(driver, { p: i / last, duration: 1500 }, i === 1 ? '+=1800' : '+=1700');
  }
  tl.add(driver, { p: 0, duration: 2600 }, '+=1800');
}
