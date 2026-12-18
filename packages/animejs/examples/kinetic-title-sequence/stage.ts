// Title stage: markup for the four cards and the sizes that fit them
export const SCENES = [
  { label: 'ember', name: 'Title' },
  { label: 'tagline', name: 'Prologue' },
  { label: 'shot', name: 'Light' },
  { label: 'credits', name: 'Credits' },
] as const;

export const TAGLINE = 'Some light takes a lifetime to arrive.';
export const ATTRIBUTION = 'From the winter diaries of Ines Calloway';

const MARKUP = `
  <div class="sun"></div>
  <section class="card c1">
    <p class="kicker k1">Halcyon Reel presents</p>
    <h1 class="word">EMBER</h1>
    <div class="rule"></div>
  </section>
  <section class="card c2">
    <p class="index">02 / Prologue</p>
    <p class="tagline">${TAGLINE}</p>
    <p class="attrib">${ATTRIBUTION}</p>
  </section>
  <section class="card c3">
    <div class="row r-a"><span>SHOT</span></div>
    <div class="row r-b"><span>by</span></div>
    <div class="row r-c"><span>FIRELIGHT</span></div>
    <svg class="scribble" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
      <path class="stroke thick" d="M3 24 C 90 6, 190 36, 300 20 S 500 8, 597 22" />
      <path class="stroke thin" d="M40 34 C 180 26, 330 38, 560 30" />
    </svg>
  </section>
  <section class="card c4">
    <p class="credit small">Written and directed by</p>
    <p class="credit name">Odalys Brenwick</p>
    <p class="credit small">Music by</p>
    <p class="credit name">Tomasz Ferreira-Hale</p>
    <p class="credit small">Opening night</p>
    <p class="credit name finale">Halcyon Reel Festival</p>
  </section>`;

export type Refs = ReturnType<typeof queryRefs>;

export function createStage(): HTMLElement {
  const stage = document.createElement('div');
  stage.className = 'stage';
  stage.innerHTML = MARKUP;
  return stage;
}

export function queryRefs(stage: HTMLElement) {
  const q = <T extends Element>(s: string): T => stage.querySelector<T>(s)!;
  const all = <T extends Element>(s: string): T[] => [...stage.querySelectorAll<T>(s)];
  return {
    stage,
    sun: q<HTMLElement>('.sun'),
    cards: all<HTMLElement>('.card'),
    kicker: q<HTMLElement>('.k1'),
    word: q<HTMLElement>('.word'),
    rule: q<HTMLElement>('.rule'),
    index: q<HTMLElement>('.index'),
    tagline: q<HTMLElement>('.tagline'),
    attrib: q<HTMLElement>('.attrib'),
    rows: all<HTMLElement>('.row'),
    strokes: all<SVGPathElement>('.stroke'),
    credits: all<HTMLElement>('.credit'),
  };
}

/** Put the text back to what the markup says (scrambleText leaves its last frame behind). */
export function resetStage(refs: Refs): void {
  refs.tagline.textContent = TAGLINE;
  refs.attrib.textContent = ATTRIBUTION;
  refs.stage.style.setProperty('--bg', INK);
  refs.stage.style.setProperty('--fg', PAPER);
}

export const INK = '#0e0b0a';
export const PAPER = '#f1e7d5';

/** Size every scene from the box so the type is big at 1200px and still fits at 360px. */
export function fit(stage: HTMLElement): void {
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const set = (k: string, px: number): void => stage.style.setProperty(k, `${Math.round(px)}px`);
  set('--s1', Math.min((w * 0.88) / 3.7, h * 0.46));
  set('--s2', Math.min(w * 0.085, h * 0.13));
  set('--s3', Math.min((w * 0.86) / 6.3, h * 0.2));
  set('--s4', Math.max(15, Math.min(w * 0.05, h * 0.075)));
  set('--small', Math.max(9, Math.min(w * 0.021, h * 0.032)));
  set('--sun', Math.min(w, h) * 0.95);
  set('--pad', Math.max(22, Math.min(w, h) * 0.06));
}
