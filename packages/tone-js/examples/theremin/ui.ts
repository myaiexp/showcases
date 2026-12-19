// The control bar and the first-touch hint: three cycling buttons (Snap, Wave, Echo)
export type Setting = 'snap' | 'wave' | 'echo';

const ORDER: readonly { id: Setting; name: string; key: string }[] = [
  { id: 'snap', name: 'Snap', key: 'S' },
  { id: 'wave', name: 'Wave', key: 'W' },
  { id: 'echo', name: 'Echo', key: 'E' },
];

export interface Controls {
  bar: HTMLElement;
  hint: HTMLElement;
  /** Shows `label` as the current value of a setting. */
  show(id: Setting, label: string): void;
  /** Fades the first-touch hint out for good. */
  dismissHint(): void;
}

/** Builds the bar and the hint into `root`; `cycle` is called when a button is pressed. */
export function createControls(root: HTMLElement, signal: AbortSignal, cycle: (id: Setting) => void): Controls {
  const bar = document.createElement('div');
  bar.className = 'th-bar';
  const values = new Map<Setting, HTMLElement>();
  for (const s of ORDER) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'th-opt';
    b.title = `${s.name} (key ${s.key})`;
    const k = document.createElement('span');
    k.className = 'th-k';
    k.textContent = s.name;
    const v = document.createElement('span');
    v.className = 'th-v';
    values.set(s.id, v);
    b.append(k, v);
    b.addEventListener('click', () => cycle(s.id), { signal });
    bar.append(b);
  }

  const hint = document.createElement('div');
  hint.className = 'th-hint';
  const title = document.createElement('p');
  title.className = 'th-hint-title';
  title.textContent = 'Touch the sky';
  const sub = document.createElement('p');
  sub.className = 'th-hint-sub';
  sub.textContent = 'Slide for pitch, rise for brightness. Up to four fingers.';
  hint.append(title, sub);

  root.append(hint, bar);
  return {
    bar,
    hint,
    show: (id, label) => void (values.get(id)!.textContent = label),
    dismissHint: () => hint.classList.add('th-gone'),
  };
}

/** The setting a key cycles, if it is one of ours. */
export function settingForKey(key: string): Setting | null {
  const k = key.toUpperCase();
  return ORDER.find((s) => s.key === k)?.id ?? null;
}
