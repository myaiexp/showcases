// The story DOM: an inner scroller holding the sticky panel and the text steps, plus layout and the active step
import { STEPS } from './copy.ts';
import { buildPanel, type PanelRefs } from './panel.ts';

export interface StepRefs {
  el: HTMLElement;
  kicker: HTMLElement;
  title: HTMLElement;
  rule: HTMLElement;
  body: HTMLElement;
}

/** The visible text region of the scroller, in px from its top. */
export interface Metrics {
  height: number;
  visTop: number;
  visHeight: number;
  stacked: boolean;
}

export interface Story {
  root: HTMLElement;
  scroller: HTMLElement;
  track: HTMLElement;
  panel: PanelRefs;
  steps: StepRefs[];
  layout(): Metrics;
  setActive(i: number): void;
  /** Scroll offset at which step i is centred in the text region. */
  scrollOf(i: number): number;
  dispose(): void;
}

const pad = (n: number): string => String(n + 1).padStart(2, '0');

export function buildStory(el: HTMLElement, preview: boolean): Story {
  const root = document.createElement('div');
  root.className = preview ? 'ss ss-preview' : 'ss';
  const scroller = document.createElement('div');
  scroller.className = 'ss-scroll';
  if (preview) {
    scroller.setAttribute('aria-hidden', 'true');
    scroller.inert = true;
  } else {
    scroller.tabIndex = 0;
    scroller.setAttribute('role', 'region');
    scroller.setAttribute('aria-label', 'Scroll story: the phases of a total solar eclipse');
  }
  const track = document.createElement('div');
  track.className = 'ss-track';
  const panel = buildPanel();
  const column = document.createElement('div');
  column.className = 'ss-steps';

  const steps = STEPS.map((s, i): StepRefs => {
    const step = document.createElement('section');
    step.className = 'ss-step';
    step.innerHTML = `<div class="ss-copy"><p class="ss-kicker">${pad(i)} <span>${s.name}</span></p><h2 class="ss-title"></h2><div class="ss-rule"></div><p class="ss-body"></p></div>`;
    const q = (sel: string): HTMLElement => step.querySelector<HTMLElement>(sel)!;
    q('.ss-title').textContent = s.title;
    q('.ss-body').textContent = s.body;
    column.append(step);
    return { el: step, kicker: q('.ss-kicker'), title: q('.ss-title'), rule: q('.ss-rule'), body: q('.ss-body') };
  });

  const dotButtons = STEPS.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ss-dot';
    b.setAttribute('aria-label', `Step ${i + 1}: ${s.name}`);
    b.tabIndex = preview ? -1 : 0;
    panel.dots.append(b);
    return b;
  });

  track.append(panel.root, column);
  scroller.append(track);
  root.append(scroller);
  el.append(root);

  const scrollOf = (i: number): number => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    return (max * i) / (STEPS.length - 1);
  };
  const onDot = (e: Event): void => {
    const i = dotButtons.indexOf(e.currentTarget as HTMLButtonElement);
    scroller.scrollTo({ top: scrollOf(i), behavior: 'smooth' });
  };
  dotButtons.forEach((b) => b.addEventListener('click', onDot));

  const setActive = (i: number): void => {
    panel.label.textContent = `${pad(i)} / ${pad(STEPS.length - 1)}  ${STEPS[i]!.name}`;
    dotButtons.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    steps.forEach((s, k) => s.el.classList.toggle('is-active', k === i));
  };
  setActive(0);

  return {
    root,
    scroller,
    track,
    panel,
    steps,
    scrollOf,
    setActive,
    layout() {
      const height = el.clientHeight || 420;
      const width = el.clientWidth || 800;
      // Narrow full views stack: the sticky visual sits above the text.
      const stacked = !preview && width < 720;
      const panelH = stacked ? Math.round(Math.min(height * 0.46, 340)) : height;
      root.classList.toggle('is-stacked', stacked);
      root.style.setProperty('--ss-h', `${height}px`);
      root.style.setProperty('--ss-ph', `${panelH}px`);
      const visTop = stacked ? panelH : 0;
      return { height, visTop, visHeight: height - visTop, stacked };
    },
    dispose() {
      dotButtons.forEach((b) => b.removeEventListener('click', onDot));
      root.remove();
    },
  };
}
