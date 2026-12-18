// Scroll Story: a scrollytelling essay in its own scroller, driven by anime.js onScroll
import { createScope } from 'animejs';
import type { Mount } from '@/types.ts';
import { buildChoreo } from './choreo.ts';
import { autoScroll } from './preview.ts';
import { buildStory } from './story.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const story = buildStory(el, preview);
  let scope: ReturnType<typeof createScope> | undefined;

  // splitText wraps each heading line in fixed elements and the thresholds are measured
  // in pixels, so a resize reverts the scope and builds it again in place.
  const build = (): void => {
    const metrics = story.layout();
    scope = createScope({ root: story.root });
    try {
      scope.add(() => {
        buildChoreo(story, metrics, story.setActive);
        if (preview) autoScroll(story);
      });
    } catch (err) {
      scope.revert();
      scope = undefined;
      throw err;
    }
  };
  // splitText finds no lines while a webfont is still loading, so wait for fonts first.
  let disposed = false;
  const buildWhenFontsReady = (): void => {
    const ready = document.fonts?.ready ?? Promise.resolve();
    void ready.then(() => {
      if (disposed) return;
      scope?.revert();
      try {
        build();
      } catch (err) {
        console.error(err);
      }
    });
  };
  if (document.fonts?.status === 'loading') buildWhenFontsReady();
  else build();

  let lastW = el.clientWidth;
  let lastH = el.clientHeight;
  let timer = 0;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth === lastW && el.clientHeight === lastH) return;
    lastW = el.clientWidth;
    lastH = el.clientHeight;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      buildWhenFontsReady();
    }, 150);
  });
  ro.observe(el);

  return () => {
    disposed = true;
    clearTimeout(timer);
    ro.disconnect();
    scope?.revert();
    story.dispose();
  };
};

export default mount;
