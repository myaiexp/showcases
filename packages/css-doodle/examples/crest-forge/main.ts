// Crest forge: type a name and a heraldic crest is drawn from it, all of it picked inside css-doodle
import type { Mount } from '@/types.ts';
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import { cleanName, crestCode, DEFAULT_NAME, seedOf } from './crest.ts';
import { createControls, SAMPLES, type Controls } from './ui.ts';
import './style.css';

const CARD_NAMES = ['Hartwell', 'Marguerite', 'Ironwood', 'Okonkwo', 'Lindqvist', 'Vesper'];

const div = (cls: string, parent: HTMLElement): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = cls;
  parent.append(d);
  return d;
};

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const { root, preview } = stage;
  root.dataset.mode = preview ? 'card' : 'full';
  const state = { name: preview ? CARD_NAMES[0]! : DEFAULT_NAME, variant: 0 };

  const crest = div('cf-crest', root);
  const plate = preview ? div('cf-plate', root) : undefined;
  if (plate) div('cf-plate-cap', plate).textContent = 'The name is the seed';
  const typed = plate ? div('cf-typed', plate) : undefined;
  if (plate) div('cf-plate-seed', plate);
  const doodle = stage.doodle(crestCode(state.name, 0, preview ? 0 : 1), { parent: crest });

  // One compile per frame at most, however fast the field changes.
  let dirty = false;
  const compile = (): void => {
    dirty = true;
  };
  stage.frame(() => {
    if (!dirty) return;
    dirty = false;
    crest.classList.add('struck');
    stage.setCode(doodle, crestCode(state.name, state.variant, preview ? 0 : 1));
    stage.after(40, () => crest.classList.remove('struck'));
  });

  let controls: Controls | undefined;
  const sync = (): void => {
    controls?.sync(cleanName(state.name), state.variant);
    const seed = plate?.querySelector('.cf-plate-seed');
    if (seed) seed.textContent = `seed: ${seedOf(state.name, state.variant)}`;
  };

  let demo = true;
  const setName = (raw: string, show = true): void => {
    state.name = cleanName(raw) || DEFAULT_NAME;
    state.variant = 0;
    if (show) controls?.show(cleanName(raw));
    sync();
    compile();
  };

  if (!preview) {
    controls = createControls(stage, root, {
      name: (raw) => {
        demo = false;
        setName(raw, false);
      },
      sample: (n) => {
        demo = false;
        setName(n);
      },
      another: () => {
        demo = false;
        state.variant += 1;
        sync();
        compile();
      },
    });
    root.addEventListener('pointerdown', (e) => e.isTrusted && (demo = false), { signal: stage.signal, capture: true });
    root.addEventListener('keydown', (e) => e.isTrusted && (demo = false), { signal: stage.signal, capture: true });
    controls.show(state.name);
  }
  sync();

  function layout(w: number, h: number): void {
    const wide = w >= 720;
    root.dataset.layout = preview ? (w >= 480 ? 'plate' : 'solo') : wide ? 'wide' : 'tall';
    root.dataset.short = String(!preview && h < 720);
    const panelW = Math.round(Math.min(430, Math.max(320, w * 0.34)));
    root.style.setProperty('--panel', `${panelW}px`);
    root.style.setProperty('--crest-h', `${Math.round(Math.max(250, h * 0.52))}px`);
  }
  layout(stage.width, stage.height);
  stage.onResize(layout);

  // The script a reader performs: type a name letter by letter, let the crest be struck, begin again.
  const names = preview ? CARD_NAMES : SAMPLES;
  stage.play(async () => {
    for (let i = 1; demo; i++) {
      await stage.wait(preview ? 2800 : 4200);
      if (!demo) return;
      const next = names[i % names.length]!;
      for (let c = 1; c <= next.length && demo; c++) {
        const partial = next.slice(0, c);
        if (typed) typed.textContent = partial;
        controls?.show(partial);
        await stage.wait(preview ? 70 : 90);
      }
      if (!demo) return;
      setName(next, false);
    }
  });
  if (typed) typed.textContent = state.name;
  return stage.dispose;
};

export default mount;
