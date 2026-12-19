// The control bar and the first-touch hint: Pitch and Drift cycle, Freeze, Reverse and Tape toggle
export type Setting = 'pitch' | 'drift' | 'freeze' | 'reverse' | 'tape';

const ORDER: readonly { id: Setting; name: string; key: string; toggle: boolean }[] = [
  { id: 'pitch', name: 'Pitch', key: 'P', toggle: false },
  { id: 'drift', name: 'Drift', key: 'D', toggle: false },
  { id: 'freeze', name: 'Freeze', key: 'F', toggle: true },
  { id: 'reverse', name: 'Reverse', key: 'R', toggle: true },
  { id: 'tape', name: 'Tape', key: 'T', toggle: true },
];

export interface Controls {
  /** Shows `label` as the value of a setting; toggles also light up while `on`. */
  show(id: Setting, label: string, on?: boolean): void;
  /** Rewrites the hint's two lines (it first says the recording is being made). */
  say(title: string, sub: string): void;
  /** Fades the hint out for good. */
  dismissHint(): void;
}

/** Builds the bar and the hint into `root`; `press` is called when a button is pressed. */
export function createControls(root: HTMLElement, signal: AbortSignal, press: (id: Setting) => void): Controls {
  const bar = document.createElement('div');
  bar.className = 'gf-bar';
  const parts = new Map<Setting, { button: HTMLElement; value: HTMLElement }>();
  for (const s of ORDER) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gf-opt';
    b.title = `${s.name} (key ${s.key})`;
    const k = document.createElement('span');
    k.className = 'gf-k';
    k.textContent = s.name;
    const v = document.createElement('span');
    v.className = 'gf-v';
    parts.set(s.id, { button: b, value: v });
    b.append(k, v);
    b.addEventListener('click', () => press(s.id), { signal });
    bar.append(b);
  }

  const hint = document.createElement('div');
  hint.className = 'gf-hint';
  const title = document.createElement('p');
  title.className = 'gf-hint-title';
  const sub = document.createElement('p');
  sub.className = 'gf-hint-sub';
  hint.append(title, sub);
  root.append(hint, bar);

  return {
    show(id, label, on) {
      const p = parts.get(id)!;
      p.value.textContent = label;
      p.button.classList.toggle('gf-on', !!on);
      if (ORDER.find((s) => s.id === id)!.toggle) p.button.setAttribute('aria-pressed', String(!!on));
    },
    say(t, s) {
      title.textContent = t;
      sub.textContent = s;
    },
    dismissHint: () => hint.classList.add('gf-gone'),
  };
}

/** The setting a key presses, if it is one of ours. */
export function settingForKey(key: string): Setting | null {
  const k = key.toUpperCase();
  return ORDER.find((s) => s.key === k)?.id ?? null;
}
