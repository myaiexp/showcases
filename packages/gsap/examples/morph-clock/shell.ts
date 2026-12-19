// Morph Clock: the static DOM skeleton, the segmented control and the bar
export type Mode = 'clock' | 'stopwatch' | 'timer';
export const MODES: Mode[] = ['clock', 'stopwatch', 'timer'];
export const NAMES: Record<Mode, string> = { clock: 'Clock', stopwatch: 'Stopwatch', timer: 'Timer' };

export interface Shell {
  face: HTMLElement;
  label: HTMLElement;
  seg: HTMLElement;
  pill: HTMLElement;
  segBtn: Record<Mode, HTMLButtonElement>;
  stage: HTMLElement;
  sub: HTMLElement;
  side: HTMLElement;
  bar: HTMLElement;
  go: HTMLButtonElement;
  lap: HTMLButtonElement;
  reset: HTMLButtonElement;
  minus: HTMLButtonElement;
  plus: HTMLButtonElement;
}

/** Builds the piece's DOM into `host`. The preview gets the label and the stage only. */
export function buildShell(host: HTMLElement, preview: boolean): Shell {
  const face = document.createElement('div');
  face.className = `mc is-clock${preview ? ' is-preview' : ''}`;
  const seg = MODES.map((m, i) => `<button type="button" class="seg-btn" data-mode="${m}" aria-label="${NAMES[m]} (key ${i + 1})">${NAMES[m]}</button>`).join('');
  face.innerHTML = `
    <div class="head">
      <div class="mc-label">Clock</div>
      <div class="seg" role="group" aria-label="Mode"><span class="seg-pill"></span>${seg}</div>
    </div>
    <div class="body">
      <div class="stage"><div class="sub"></div></div>
      <div class="side"></div>
    </div>
    <div class="bar">
      <button type="button" class="btn step b-minus" aria-label="One minute less">&minus;</button>
      <button type="button" class="btn b-lap">Lap</button>
      <button type="button" class="btn go">Start</button>
      <button type="button" class="btn b-reset">Reset</button>
      <button type="button" class="btn step b-plus" aria-label="One minute more">+</button>
    </div>`;
  host.append(face);
  const q = <T extends HTMLElement>(s: string): T => face.querySelector<T>(s)!;
  const segBtn = {} as Record<Mode, HTMLButtonElement>;
  for (const m of MODES) segBtn[m] = q<HTMLButtonElement>(`[data-mode="${m}"]`);
  return {
    face,
    label: q('.mc-label'),
    seg: q('.seg'),
    pill: q('.seg-pill'),
    segBtn,
    stage: q('.stage'),
    sub: q('.sub'),
    side: q('.side'),
    bar: q('.bar'),
    go: q('.go'),
    lap: q('.b-lap'),
    reset: q('.b-reset'),
    minus: q('.b-minus'),
    plus: q('.b-plus'),
  };
}
