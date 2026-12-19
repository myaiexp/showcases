// Deep Sea Descent: SVG creatures of the midnight, abyssal and hadal zones, drawn in code
import { svg } from './art-shallow.ts';

/** An anglerfish; its lure glows (the .gl elements pulse). */
export const angler = (): string =>
  svg(
    '0 -8 170 128',
    `<path d="M26 66 L2 44 C10 62 10 74 6 92Z" fill="#1b2634"/>
     <path d="M72 98 C66 114 82 116 90 104Z" fill="#1b2634"/>
     <path d="M24 66 C22 30 90 20 126 46 C140 58 136 86 116 98 C84 114 28 104 24 66Z" fill="#1f2d3e"/>
     <path d="M30 52 C50 30 96 28 124 46" stroke="#58809a" stroke-width="2" fill="none" stroke-linecap="round"/>
     <path d="M42 92 C70 106 104 100 116 92" stroke="#3b576c" stroke-width="2" fill="none" stroke-linecap="round" stroke-opacity=".8"/>
     <path d="M126 48 C112 70 84 76 58 70" stroke="#080c12" stroke-width="5" fill="none" stroke-linecap="round"/>
     <path d="M118 56 L121 65 L124 54Z M106 66 L109 74 L112 64Z M92 72 L95 79 L98 71Z M78 74 L81 80 L84 73Z" fill="#e8f0f0"/>
     <circle cx="108" cy="40" r="5.5" fill="#d4e4ea"/><circle cx="109.5" cy="40.4" r="2.6" fill="#0a1018"/>
     <path d="M74 28 C78 0 108 -6 134 12" stroke="#33485c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
     <circle class="gl" cx="134" cy="12" r="15" fill="#6ff0d0" fill-opacity=".22"/>
     <circle class="gl" cx="134" cy="12" r="6" fill="#dcfff5"/>`,
  );

/** A gulper eel: a huge hinged mouth and a whip tail ending in a glowing tip. */
export const gulper = (): string =>
  svg(
    '0 0 250 80',
    `<path d="M56 36 C100 22 150 58 200 40 C220 34 236 40 248 36 C236 43 220 47 200 47 C150 64 100 36 56 47Z" fill="#1c2034"/>
     <path d="M70 33 C110 25 150 51 196 39" stroke="#5560a0" stroke-width="1.5" fill="none" stroke-opacity=".85"/>
     <path d="M8 40 C12 68 52 74 64 46 L58 38Z" fill="#272b46"/>
     <path d="M9 36 C9 13 46 8 64 30 L58 40 C40 34 22 36 9 36Z" fill="#202439"/>
     <path d="M10 38 C24 45 44 43 58 38 C44 54 24 54 10 38Z" fill="#05060c"/>
     <path d="M9 36 C9 13 46 8 64 30" stroke="#7580c0" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-opacity=".8"/>
     <circle cx="48" cy="23" r="3.2" fill="#d4dcff"/><circle cx="48.6" cy="23.2" r="1.4" fill="#0a0a18"/>
     <g fill="#8c98e0" fill-opacity=".6"><circle cx="90" cy="38" r="1.2"/><circle cx="116" cy="41" r="1.2"/><circle cx="142" cy="46" r="1.2"/><circle cx="168" cy="46" r="1.2"/></g>
     <circle class="gl" cx="245" cy="37" r="10" fill="#ff7a9c" fill-opacity=".25"/>
     <circle class="gl" cx="245" cy="37" r="3.6" fill="#ffd2de"/>`,
  );

/** A sea cucumber on the seafloor, papillae along its back. */
export const cucumber = (): string =>
  svg(
    '0 0 160 64',
    `<path d="M6 40 C6 22 40 14 86 16 C130 18 154 26 154 40 C154 54 120 58 80 58 C34 58 6 56 6 40Z" fill="#b98c96"/>
     <path d="M12 48 C42 58 120 60 150 46" stroke="#6f4d5b" stroke-width="3" fill="none" stroke-linecap="round" stroke-opacity=".6"/>
     <path d="M26 28 C60 18 110 20 142 30" stroke="#f4d6da" stroke-width="3" fill="none" stroke-linecap="round" stroke-opacity=".75"/>
     <path d="M30 22 l-2 -9 M46 18 l-1 -10 M62 17 l0 -10 M78 17 l1 -10 M94 18 l2 -9 M110 20 l3 -8 M126 24 l4 -7" stroke="#e8bcc4" stroke-width="2.4" stroke-linecap="round"/>
     <path d="M8 36 C0 30 -2 22 3 15 M8 42 C0 44 -2 51 4 57 M10 39 C2 38 -2 36 -3 34" stroke="#d6a6b0" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  );

/** A tripod fish standing on its elongated fin rays. */
export const tripod = (): string =>
  svg(
    '0 -6 130 126',
    `<path d="M52 40 L40 112 M82 40 L97 112 M40 33 L8 108" stroke="#9fb2bc" stroke-width="2.2" fill="none" stroke-linecap="round"/>
     <path d="M70 21 C80 3 108 -2 126 8 M64 23 C50 7 30 4 14 12" stroke="#b6c9d2" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-opacity=".85"/>
     <path d="M32 30 C42 9 86 7 106 28 C92 46 50 48 32 30Z" fill="#6f808a"/>
     <path d="M44 24 C60 14 84 16 97 26" stroke="#d2e2ea" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-opacity=".85"/>
     <path d="M104 27 C108 29 110 32 109 35" stroke="#46555e" stroke-width="2" fill="none" stroke-linecap="round"/>
     <circle cx="94" cy="25" r="3" fill="#0f171c"/><circle cx="94.8" cy="24.2" r=".9" fill="#fff"/>`,
  );

/** A translucent amphipod: a curved row of body segments, legs and long antennae. */
export const amphipod = (): string => {
  let segs = '';
  let legs = '';
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 22 + t * 86;
    const y = 50 - 30 * Math.sin(Math.PI * t * 0.9) + 8 * t;
    const a = (-Math.cos(Math.PI * t * 0.9) * 28 * Math.PI) / 180;
    const deg = Math.round((a * 180) / Math.PI);
    const rx = 12 - t * 5.5;
    const ry = 10 - t * 4;
    segs += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${deg} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#dcc8d0" fill-opacity="${(0.92 - t * 0.2).toFixed(2)}" stroke="#fff4f6" stroke-opacity=".5" stroke-width="1"/>`;
    if (i > 0 && i < 8) legs += `M${x.toFixed(1)} ${(y + ry - 1).toFixed(1)} l${i % 2 ? -4 : 3} 13 `;
  }
  return svg(
    '0 0 130 80',
    `<path d="M14 40 C6 30 0 26 -4 18 M14 44 C4 42 -2 44 -4 50" stroke="#e8d6dc" stroke-width="1.4" fill="none" stroke-linecap="round"/>
     <path d="${legs}" stroke="#d4bcc6" stroke-width="1.6" fill="none" stroke-linecap="round"/>
     ${segs}
     <circle cx="17" cy="42" r="2.6" fill="#2b1a26"/>
     <path d="M30 28 C50 14 80 14 100 36" stroke="#fff8fa" stroke-width="2" fill="none" stroke-linecap="round" stroke-opacity=".7"/>`,
  );
};

/** A hadal snailfish: a soft, pale tadpole body with a long fin ribbon. */
export const snailfish = (): string =>
  svg(
    '0 0 190 80',
    `<path d="M70 22 C100 12 150 20 188 40 C150 46 100 54 70 56Z" fill="#cdb6c8" fill-opacity=".5"/>
     <path d="M70 21 C100 11 150 19 188 40 M70 57 C100 55 150 47 188 40" stroke="#efe0ec" stroke-width="1.5" fill="none" stroke-opacity=".8"/>
     <path d="M76 24 C110 30 150 36 184 40 M76 54 C110 48 150 44 184 40" stroke="#b79cb0" stroke-width="1" fill="none" stroke-opacity=".6"/>
     <path d="M8 40 C10 18 48 10 72 22 C84 28 84 52 72 58 C46 68 8 62 8 40Z" fill="#dcc9d6" fill-opacity=".85"/>
     <path d="M18 30 C28 18 48 14 62 20" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-opacity=".7"/>
     <path d="M10 46 C16 52 24 54 32 52" stroke="#a88aa0" stroke-width="1.8" fill="none" stroke-linecap="round"/>
     <circle cx="26" cy="35" r="5" fill="#1f1628"/><circle cx="27.4" cy="33.6" r="1.4" fill="#fff"/>`,
  );

/** The seafloor: a ragged mound that stretches to the scene's width. */
export const floorArt = (fill: string, rim: string): string =>
  `<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 20 L0 9 C10 6 18 11 30 8 C44 4 56 10 68 7 C80 4 90 9 100 6 L100 20Z" fill="${fill}"/><path d="M0 9 C10 6 18 11 30 8 C44 4 56 10 68 7 C80 4 90 9 100 6" fill="none" stroke="${rim}" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg>`;
