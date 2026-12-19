// Robot Puppet: the button bar under the stage, one button per emote with its key
import { EMOTES, type EmoteName } from './emotes.ts';

export interface Controls {
  bar: HTMLElement;
  /** Marks the running emote's button (null when none is running). */
  setActive(name: EmoteName | null): void;
  /** Narrow layouts drop the nameplate and the key hints. */
  setCompact(compact: boolean): void;
}

export function createControls(parent: HTMLElement, onPick: (name: EmoteName) => void, signal: AbortSignal): Controls {
  const bar = document.createElement('div');
  bar.className = 'bar';
  const plate = document.createElement('div');
  plate.className = 'plate';
  plate.innerHTML = '<b>Moxie</b><span>workshop helper, model 7</span>';
  const row = document.createElement('div');
  row.className = 'moves';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Emotes');
  const buttons = new Map<EmoteName, HTMLButtonElement>();
  for (const e of EMOTES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'move';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<span>${e.label}</span><kbd>${e.key}</kbd>`;
    b.addEventListener('click', () => onPick(e.name), { signal });
    row.append(b);
    buttons.set(e.name, b);
  }
  bar.append(plate, row);
  parent.append(bar);

  return {
    bar,
    setActive(name) {
      for (const [n, b] of buttons) b.setAttribute('aria-pressed', String(n === name));
    },
    setCompact(compact) {
      bar.classList.toggle('compact', compact);
    },
  };
}
