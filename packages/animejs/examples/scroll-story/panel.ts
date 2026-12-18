// The sticky visual: an SVG sky with the Sun, a Moon mask, corona streamers, stars and a diagram
const CX = 200;
const CY = 160;
const SUN_R = 58;
const MOON_R = 66;
let uid = 0;

/** Deterministic pseudo-random in [0, 1): the same sky every mount. */
const rnd = (i: number, k: number): number => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export interface PanelRefs {
  root: HTMLElement;
  label: HTMLElement;
  dots: HTMLElement;
  bar: HTMLElement;
  /** Everything that follows the Moon: the mask circle and its faint outline. */
  moon: SVGElement[];
  glint: SVGElement;
  bloom: SVGElement;
  glow: SVGElement;
  corona: SVGPathElement[];
  stars: SVGElement[];
  twinkle: SVGElement[];
  horizon: SVGElement;
  diagram: SVGElement;
  rays: SVGPathElement[];
}

function streamers(): string {
  const out: string[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2 + rnd(i, 1) * 0.1;
    const reach = (30 + rnd(i, 2) * 50) * (1 + 0.7 * Math.abs(Math.cos(a)));
    const bend = (rnd(i, 3) - 0.5) * 0.28;
    const at = (r: number, da = 0): string =>
      `${(CX + Math.cos(a + da) * r).toFixed(1)} ${(CY + Math.sin(a + da) * r).toFixed(1)}`;
    const r0 = SUN_R + 3;
    out.push(
      `<path class="corona-ray" d="M${at(r0)} Q${at(r0 + reach * 0.55, bend)} ${at(r0 + reach, bend * 0.4)}" stroke-width="${(0.7 + rnd(i, 4) * 1.8).toFixed(2)}"/>`,
    );
  }
  return out.join('');
}

function stars(): string {
  const out: string[] = [];
  for (let i = 0; i < 44; i++) {
    const x = 8 + rnd(i, 5) * 384;
    const y = 8 + rnd(i, 6) * 300;
    if (Math.hypot(x - CX, y - CY) < 120) continue;
    out.push(`<circle class="star${i % 4 === 0 ? ' tw' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.7 + rnd(i, 7) * 1.1).toFixed(2)}"/>`);
  }
  return out.join('');
}

const RAY_A = 'M62 140 L200 154 L338 160';
const RAY_B = 'M62 180 L200 166 L338 160';

export function buildPanel(): PanelRefs {
  const id = `ss${++uid}`;
  const root = document.createElement('div');
  root.className = 'ss-panel';
  root.innerHTML = `
    <div class="ss-top"><span class="ss-label"></span><nav class="ss-dots" aria-label="Story steps"></nav></div>
    <div class="ss-bar"><i></i></div>
    <svg class="ss-art" viewBox="0 0 400 400" role="img" aria-label="The Moon crossing the Sun during a total solar eclipse" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="${id}-bloom"><stop offset="0.35" stop-color="#ffe9b0" stop-opacity="0.9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-glow"><stop offset="0.38" stop-color="#f2f4ff" stop-opacity="0.95"/><stop offset="0.55" stop-color="#cfd8ff" stop-opacity="0.35"/><stop offset="1" stop-color="#9aa8ff" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-horizon" cx="0.5" cy="1" r="1"><stop offset="0" stop-color="#ff8a3d" stop-opacity="0.95"/><stop offset="0.55" stop-color="#d4506a" stop-opacity="0.4"/><stop offset="1" stop-color="#d4506a" stop-opacity="0"/></radialGradient>
        <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="600">
          <rect x="-100" y="-100" width="600" height="600" fill="#fff"/>
          <circle class="moon-cut" cx="${CX}" cy="${CY}" r="${MOON_R}" fill="#000"/>
        </mask>
      </defs>
      <ellipse class="horizon" cx="200" cy="410" rx="340" ry="190" fill="url(#${id}-horizon)" opacity="0"/>
      <g class="stars">${stars()}</g>
      <g mask="url(#${id}-mask)">
        <circle class="bloom" cx="${CX}" cy="${CY}" r="150" fill="url(#${id}-bloom)"/>
        <circle class="glow" cx="${CX}" cy="${CY}" r="170" fill="url(#${id}-glow)" opacity="0"/>
        <g class="corona">${streamers()}</g>
        <circle class="sun" cx="${CX}" cy="${CY}" r="${SUN_R}"/>
      </g>
      <circle class="moon-ring" cx="${CX}" cy="${CY}" r="${MOON_R}"/>
      <g class="glint" opacity="0" transform="translate(${CX - SUN_R + 1} ${CY})">
        <path d="M0 -30 L2.4 -2.4 L30 0 L2.4 2.4 L0 30 L-2.4 2.4 L-30 0 L-2.4 -2.4 Z"/>
        <circle r="5"/>
      </g>
      <g class="diagram">
        <path class="guide" d="${RAY_A}"/><path class="guide" d="${RAY_B}"/>
        <path class="ray" d="${RAY_A}"/><path class="ray" d="${RAY_B}"/>
        <circle class="d-sun" cx="60" cy="160" r="20"/>
        <circle class="d-moon" cx="200" cy="160" r="5.5"/>
        <circle class="d-earth" cx="338" cy="160" r="10"/>
        <text x="60" y="196">Sun</text><text x="200" y="196">Moon</text><text x="338" y="196">Earth</text>
        <text class="note" x="200" y="214">not to scale</text>
      </g>
    </svg>`;
  const q = <T extends Element>(sel: string): T => root.querySelector<T>(sel)!;
  const qa = <T extends Element>(sel: string): T[] => [...root.querySelectorAll<T>(sel)];
  // The diagram lives low in the sky, below the Sun.
  q<SVGElement>('.diagram').setAttribute('transform', 'translate(0 175)');
  return {
    root,
    label: q('.ss-label'),
    dots: q('.ss-dots'),
    bar: q('.ss-bar i'),
    moon: [q('.moon-cut'), q('.moon-ring')],
    glint: q('.glint'),
    bloom: q('.bloom'),
    glow: q('.glow'),
    corona: qa<SVGPathElement>('.corona-ray'),
    stars: qa('.star'),
    twinkle: qa('.tw'),
    horizon: q('.horizon'),
    diagram: q('.diagram'),
    rays: qa<SVGPathElement>('.ray'),
  };
}
