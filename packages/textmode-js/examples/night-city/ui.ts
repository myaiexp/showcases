// Night city overlay: Views, Rain, Late, New block and a drag hint
import { VIEWS, type ViewName } from './views.ts';

export interface UiHandlers {
  onView(view: ViewName): void;
  onRain(on: boolean): void;
  onHour(hour: number): void;
  onReseed(): void;
}

export interface Ui {
  setView(view: ViewName): void;
  setBlock(seed: number): void;
  /** Moves the Late slider to the hour the autopilot is showing. */
  setHour(hour: number): void;
  /** Fades the hint away once the reader has used the piece. */
  dismissHint(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function createUi(root: HTMLElement, signal: AbortSignal, h: UiHandlers, rain: boolean): Ui {
  const on = (target: HTMLElement, type: string, fn: (e: Event) => void): void => target.addEventListener(type, fn, { signal });

  const title = el('div', 'nc-title');
  const name = el('span', 'nc-name', 'Night city');
  const block = el('span', 'nc-block');
  title.append(name, block);

  const bar = el('div', 'nc-bar');
  const views = el('div', 'nc-views');
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', 'Views');
  const buttons = new Map<ViewName, HTMLButtonElement>();
  for (const v of VIEWS) {
    const b = el('button', 'nc-btn', v.label);
    b.type = 'button';
    on(b, 'click', () => h.onView(v.id));
    buttons.set(v.id, b);
    views.append(b);
  }
  const viewsLabel = el('span', 'nc-cap', 'Views');

  const rainBtn = el('button', 'nc-btn nc-toggle', 'Rain');
  rainBtn.type = 'button';
  let rainOn = rain;
  const paintRain = (): void => {
    rainBtn.setAttribute('aria-pressed', String(rainOn));
    rainBtn.dataset.on = String(rainOn);
  };
  paintRain();
  on(rainBtn, 'click', () => {
    rainOn = !rainOn;
    paintRain();
    h.onRain(rainOn);
  });

  const late = el('label', 'nc-late');
  const lateCap = el('span', 'nc-cap', 'Late');
  const slider = el('input', 'nc-range');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '1';
  slider.step = '0.01';
  slider.value = '0.12';
  slider.setAttribute('aria-label', 'Late: how many windows have gone dark');
  on(slider, 'input', () => h.onHour(Number(slider.value)));
  late.append(lateCap, slider);

  const reseed = el('button', 'nc-btn', 'New block');
  reseed.type = 'button';
  on(reseed, 'click', () => h.onReseed());

  bar.append(viewsLabel, views, rainBtn, late, reseed);
  const hint = el('div', 'nc-hint', 'Drag to orbit and tilt  /  pinch or scroll to zoom  /  twist to spin');
  root.append(title, bar, hint);

  return {
    setView(view) {
      for (const [id, b] of buttons) b.setAttribute('aria-pressed', String(id === view));
    },
    setHour(hour) {
      slider.value = hour.toFixed(2);
    },
    setBlock(seed) {
      block.textContent = `Block ${String(seed % 10000).padStart(4, '0')}`;
    },
    dismissHint() {
      hint.dataset.gone = 'true';
    },
  };
}
