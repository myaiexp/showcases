// Micro-interactions: a settings and checkout board where every control has its own crafted motion
import { createScope } from 'animejs';
import type { Mount } from '@/types.ts';
import { boardHTML } from './board.ts';
import { Channels, type Ctx } from './channels.ts';
import { mountChip } from './chip.ts';
import { mountDownload } from './download.ts';
import { mountField } from './field.ts';
import { mountLike } from './like.ts';
import { mountMenu } from './menu.ts';
import { mountPlan } from './plan.ts';
import { playScript, type Controls } from './script.ts';
import { mountSwitches } from './switches.ts';
import { mountToasts, type Toasts } from './toasts.ts';
import './style.css';
import './controls.css';
import './forms.css';

const MESSAGES: Array<[string, string]> = [
  ['New comment', 'Tomas replied on Orbit roadmap'],
  ['Backup finished', '2.4 GB synced to your drive'],
  ['Teammate joined', 'Priya accepted your invite'],
  ['Draft restored', 'Offline edits merged cleanly'],
];

const PREVIEW_W = 900; // the card shows the board at this design width, scaled to fit

const mount: Mount = (el, { preview, signal }) => {
  let pings = 0;
  const stage = document.createElement('div');
  stage.className = preview ? 'mi-stage is-preview' : 'mi-stage';
  stage.innerHTML = boardHTML();
  el.append(stage);
  if (preview) stage.inert = true; // no controls in a card: the script plays it

  const life = new AbortController();
  const timeouts = new Set<number>();
  const ch = new Channels();
  let toasts: Toasts | undefined;
  const ctx: Ctx = {
    ch,
    toast: (title, body) => toasts?.show(title, body),
    later: (fn, ms) => {
      const id = window.setTimeout(() => {
        timeouts.delete(id);
        fn();
      }, ms);
      timeouts.add(id);
    },
  };

  // Scales the fixed-width preview board into the card; the full view just fills el.
  let fit = (): void => undefined;
  let ro: ResizeObserver | undefined;
  if (preview) {
    fit = () => {
      const s = Math.min(el.clientWidth / PREVIEW_W, el.clientHeight / stage.offsetHeight);
      const x = (el.clientWidth - PREVIEW_W * s) / 2;
      const y = (el.clientHeight - stage.offsetHeight * s) / 2;
      stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    };
    fit();
    ro = new ResizeObserver(fit);
    ro.observe(el);
  }

  const scope = createScope({ root: el }).add(() => {
    const s = life.signal;
    toasts = mountToasts(stage, ctx, s);
    const controls: Controls = {
      switches: mountSwitches(stage, ctx, s),
      like: mountLike(stage, ctx, s),
      download: mountDownload(stage, ctx, s),
      menu: mountMenu(stage, ctx, s),
      plan: mountPlan(stage, ctx, s),
      field: mountField(stage, ctx, s),
      chip: mountChip(stage, ctx, s),
      toasts,
    };

    stage.querySelector('[data-act="ping"]')?.addEventListener('click', () => {
      const n = ++pings;
      toasts?.show(MESSAGES[n % MESSAGES.length]![0], MESSAGES[n % MESSAGES.length]![1]);
    }, { signal: s });
    stage.querySelector('[data-act="clear"]')?.addEventListener('click', () => toasts?.clear(), { signal: s });

    if (preview) {
      fit();
      playScript(controls);
    }
  });
  const stop = (): void => {
    life.abort();
    ro?.disconnect();
    timeouts.forEach((id) => window.clearTimeout(id));
    timeouts.clear();
    ch.dispose();
    toasts?.dispose();
    scope.revert();
  };
  signal.addEventListener('abort', stop, { once: true });
  return stop;
};

export default mount;
