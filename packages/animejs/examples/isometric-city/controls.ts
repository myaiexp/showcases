// Control bar: seed, new city, time scrubber, auto toggle
export interface Controls {
  height: () => number;
  showPhase: (p: number) => void;
  setSeed: (seed: number) => void;
  onNewCity: (cb: () => void) => void;
  onSeed: (cb: (seed: number) => void) => void;
  onScrub: (cb: (p: number) => void) => void;
  onAuto: (cb: (auto: boolean) => void) => void;
}

const NAMES: [number, string][] = [[0.08, 'Dawn'], [0.4, 'Day'], [0.58, 'Dusk'], [0.9, 'Night'], [1.01, 'Dawn']];
const nameOf = (p: number): string => NAMES.find(([upto]) => p < upto)![1];

export const createControls = (stage: HTMLElement): Controls => {
  const bar = document.createElement('div');
  bar.className = 'bar';
  bar.innerHTML = `
    <div class="group seed">
      <button class="btn primary" type="button" data-act="new">New city</button>
      <label class="field">Seed
        <input type="text" inputmode="numeric" maxlength="6" spellcheck="false" aria-label="City seed" />
      </label>
    </div>
    <div class="group time">
      <span class="phase">Day</span>
      <input class="scrub" type="range" min="0" max="1000" step="1" value="200" aria-label="Time of day" />
      <button class="btn auto" type="button" aria-pressed="true">Auto</button>
    </div>`;
  const hint = document.createElement('p');
  hint.className = 'hint';
  hint.textContent = 'Tap a block to raise it. Tap an empty lot to build.';
  stage.append(hint, bar);

  const seedInput = bar.querySelector<HTMLInputElement>('.field input')!;
  const newBtn = bar.querySelector<HTMLButtonElement>('[data-act="new"]')!;
  const range = bar.querySelector<HTMLInputElement>('.scrub')!;
  const auto = bar.querySelector<HTMLButtonElement>('.auto')!;
  const label = bar.querySelector<HTMLElement>('.phase')!;

  return {
    height: () => bar.offsetHeight + 8,
    showPhase: (p) => {
      label.textContent = nameOf(p);
      if (document.activeElement !== range) range.value = String(Math.round(p * 1000));
    },
    setSeed: (seed) => {
      seedInput.value = String(seed);
    },
    onNewCity: (cb) => newBtn.addEventListener('click', cb),
    onSeed: (cb) =>
      seedInput.addEventListener('change', () => {
        const value = parseInt(seedInput.value.replace(/\D/g, ''), 10);
        if (Number.isFinite(value)) cb(value);
      }),
    onScrub: (cb) =>
      range.addEventListener('input', () => {
        auto.setAttribute('aria-pressed', 'false');
        cb(Number(range.value) / 1000);
      }),
    onAuto: (cb) =>
      auto.addEventListener('click', () => {
        const on = auto.getAttribute('aria-pressed') !== 'true';
        auto.setAttribute('aria-pressed', String(on));
        cb(on);
      }),
  };
};
