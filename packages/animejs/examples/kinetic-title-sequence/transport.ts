// Transport bar: play/pause, a timeline scrubber, one chip per scene
import { SCENES } from './stage.ts';
import type { Sequence } from './sequence.ts';

export interface Transport {
  root: HTMLElement;
  /** Called from the timeline's onUpdate: move the scrubber and the active chip. */
  sync(tl: Sequence['tl']): void;
  dispose(): void;
}

export function createTransport(getSeq: () => Sequence): Transport {
  const root = document.createElement('div');
  root.className = 'transport';
  root.innerHTML = `
    <button class="play" type="button" aria-label="Pause"><i></i><i></i></button>
    <input class="scrub" type="range" min="0" max="1000" step="1" value="0" aria-label="Timeline position" />
    <div class="chips">${SCENES.map((s, i) => `<button type="button" class="chip" data-label="${s.label}"><b>0${i + 1}</b>${s.name}</button>`).join('')}</div>`;
  const play = root.querySelector<HTMLButtonElement>('.play')!;
  const scrub = root.querySelector<HTMLInputElement>('.scrub')!;
  const chips = [...root.querySelectorAll<HTMLButtonElement>('.chip')];

  let resumeAfterScrub = false;
  let scrubbing = false;

  const paintPlay = (): void => {
    const paused = getSeq().tl.paused;
    play.dataset.state = paused ? 'paused' : 'playing';
    play.setAttribute('aria-label', paused ? 'Play' : 'Pause');
  };
  const sync: Transport['sync'] = (tl) => {
    const t = tl.iterationCurrentTime;
    scrub.max = String(Math.round(tl.iterationDuration));
    if (!scrubbing) scrub.value = String(Math.round(t));
    scrub.style.setProperty('--fill', `${(t / tl.iterationDuration) * 100}%`);
    const labels = getSeq().labels;
    const active = SCENES.reduce((a, s, i) => (t >= (labels[s.label] ?? 0) ? i : a), 0);
    chips.forEach((c, i) => c.classList.toggle('on', i === active));
    paintPlay();
  };

  const onPlay = (): void => {
    const { tl } = getSeq();
    if (tl.paused) tl.play();
    else tl.pause();
    paintPlay();
  };
  const onChip = (e: Event): void => {
    const chip = (e.target as Element).closest<HTMLElement>('.chip');
    if (chip) getSeq().tl.seek(getSeq().labels[chip.dataset.label!] ?? 0);
  };
  const onScrubStart = (): void => {
    scrubbing = true;
    resumeAfterScrub = !getSeq().tl.paused;
    getSeq().tl.pause();
  };
  const onScrubEnd = (): void => {
    if (!scrubbing) return;
    scrubbing = false;
    if (resumeAfterScrub) getSeq().tl.play();
    paintPlay();
  };
  const onScrub = (): void => {
    getSeq().tl.seek(+scrub.value);
  };

  play.addEventListener('click', onPlay);
  root.addEventListener('click', onChip);
  scrub.addEventListener('pointerdown', onScrubStart);
  scrub.addEventListener('input', onScrub);
  scrub.addEventListener('pointerup', onScrubEnd);
  scrub.addEventListener('pointercancel', onScrubEnd);
  scrub.addEventListener('change', onScrubEnd);

  return {
    root,
    sync,
    dispose() {
      play.removeEventListener('click', onPlay);
      root.removeEventListener('click', onChip);
      scrub.removeEventListener('pointerdown', onScrubStart);
      scrub.removeEventListener('input', onScrub);
      scrub.removeEventListener('pointerup', onScrubEnd);
      scrub.removeEventListener('pointercancel', onScrubEnd);
      scrub.removeEventListener('change', onScrubEnd);
    },
  };
}
