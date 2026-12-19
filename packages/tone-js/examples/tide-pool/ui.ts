// The control strip (Fill the pool, Tide, Depth) and the first-touch hint
export interface Controls {
  /** Switches the button between "Fill the pool" and "Drain the pool". */
  setRunning(on: boolean): void;
  /** Moves a slider by `by` and fires its input event: used by keys. */
  nudge(id: 'tide' | 'depth', by: number): void;
  dismissHint(): void;
}

export interface Handlers {
  toggle(): void;
  tide(v: number): void;
  depth(v: number): void;
}

function slider(label: string, value: number, title: string, onInput: (v: number) => void, signal: AbortSignal): { el: HTMLElement; input: HTMLInputElement } {
  const wrap = document.createElement('label');
  wrap.className = 'tp-slider';
  wrap.title = title;
  const name = document.createElement('span');
  name.className = 'tp-k';
  name.textContent = label;
  const input = document.createElement('input');
  input.type = 'range';
  input.min = '0';
  input.max = '1';
  input.step = '0.01';
  input.value = String(value);
  input.className = 'tp-range';
  input.setAttribute('aria-label', label);
  input.addEventListener('input', () => onInput(Number(input.value)), { signal });
  wrap.append(name, input);
  return { el: wrap, input };
}

/** Builds the bar into `root` and the hint over `stage`. */
export function createControls(root: HTMLElement, stage: HTMLElement, signal: AbortSignal, h: Handlers, start: { tide: number; depth: number }): Controls {
  const bar = document.createElement('div');
  bar.className = 'tp-bar';
  const fill = document.createElement('button');
  fill.type = 'button';
  fill.className = 'tp-fill';
  fill.textContent = 'Fill the pool';
  fill.title = 'Start or stop the tide (Space)';
  fill.addEventListener('click', () => h.toggle(), { signal });
  const tide = slider('Tide', start.tide, 'How many creatures sing (left and right arrows)', h.tide, signal);
  const depth = slider('Depth', start.depth, 'Reverb and filter depth (up and down arrows)', h.depth, signal);
  bar.append(fill, tide.el, depth.el);

  const hint = document.createElement('div');
  hint.className = 'tp-hint';
  const title = document.createElement('p');
  title.className = 'tp-hint-title';
  title.textContent = 'Touch the water';
  const sub = document.createElement('p');
  sub.className = 'tp-hint-sub';
  sub.textContent = 'Drop a pebble. Nearer the middle is lower. Drag a creature to move it.';
  hint.append(title, sub);
  stage.append(hint);
  root.append(bar);

  const inputs = { tide, depth };
  return {
    setRunning(on) {
      fill.textContent = on ? 'Drain the pool' : 'Fill the pool';
      fill.classList.toggle('tp-on', on);
    },
    nudge(id, by) {
      const i = inputs[id].input;
      i.value = String(Math.min(1, Math.max(0, Number(i.value) + by)));
      i.dispatchEvent(new Event('input'));
    },
    dismissHint: () => hint.classList.add('tp-gone'),
  };
}
