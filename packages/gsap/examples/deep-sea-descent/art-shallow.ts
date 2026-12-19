// Deep Sea Descent: SVG creatures of the sunlit and twilight zones, drawn in code
export const svg = (vb: string, body: string): string => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;

const fish = (x: number, y: number, s: number, hue: string, belly: string): string =>
  `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M2 0 L-14 -9 C-9 -3 -9 3 -14 9Z" fill="${hue}" fill-opacity=".8"/>
    <path d="M18 -9 L26 -17 L33 -8Z" fill="${hue}" fill-opacity=".8"/>
    <path d="M0 0 C12 -12 34 -12 49 0 C34 11 12 11 0 0Z" fill="${hue}"/>
    <path d="M7 3 C20 9 34 8 45 1 C34 10 14 11 7 3Z" fill="${belly}" fill-opacity=".85"/>
    <path d="M12 -4 C22 -9 34 -8 43 -3" fill="none" stroke="#f4ffff" stroke-width="1.7" stroke-linecap="round" stroke-opacity=".75"/>
    <circle cx="41" cy="-1.5" r="2" fill="#08293a"/><circle cx="41.6" cy="-2.1" r=".6" fill="#fff"/>
  </g>`;

/** A school of seven small fish. */
export const school = (): string =>
  svg(
    '0 0 200 110',
    [
      fish(24, 24, 1, '#5fb4cf', '#e2f6f8'),
      fish(88, 12, 0.85, '#6ac0d6', '#e2f6f8'),
      fish(142, 30, 0.95, '#56a6c6', '#d6f0f4'),
      fish(50, 56, 0.9, '#6ac0d6', '#e2f6f8'),
      fish(112, 62, 1.05, '#5fb4cf', '#e2f6f8'),
      fish(30, 92, 0.8, '#56a6c6', '#d6f0f4'),
      fish(98, 98, 0.9, '#6ac0d6', '#e2f6f8'),
    ].join(''),
  );

/** A sea turtle in side view, gliding right. */
export const turtle = (): string =>
  svg(
    '0 0 150 80',
    `<path d="M70 50 C74 64 90 72 106 73 C96 62 90 54 86 47Z" fill="#2d5a47"/>
     <path d="M30 46 C20 58 8 62 2 71 C16 71 32 65 44 52Z" fill="#4a7f69"/>
     <path d="M86 45 C100 62 126 70 148 70 C130 57 110 42 98 36Z" fill="#5c9879"/>
     <path d="M18 46 C20 14 70 6 100 30 C107 36 107 44 100 48 C70 55 38 55 18 46Z" fill="#3b6c53"/>
     <path d="M52 20 L48 50 M74 21 L72 51 M30 40 C40 38 50 36 60 34 M64 32 C76 34 90 36 100 38" stroke="#244a39" stroke-width="2" fill="none" stroke-linecap="round"/>
     <path d="M34 38 C38 24 62 17 82 25" stroke="#a5d8a8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-opacity=".85"/>
     <ellipse cx="113" cy="40" rx="14" ry="8.5" fill="#c9b67c"/>
     <path d="M104 35 C110 31 118 31 124 36" stroke="#efe2b0" stroke-width="2" fill="none" stroke-linecap="round" stroke-opacity=".8"/>
     <circle cx="118" cy="38" r="1.9" fill="#1c2a22"/>`,
  );

/** A moon-jelly-like jellyfish; its rim glows faintly. */
export const jelly = (): string =>
  svg(
    '0 0 120 150',
    `<g class="jt" fill="none" stroke-linecap="round">
       <path d="M44 62 C36 88 54 102 44 134" stroke="#cfe0ff" stroke-opacity=".5" stroke-width="5"/>
       <path d="M76 62 C84 88 66 104 78 138" stroke="#cfe0ff" stroke-opacity=".5" stroke-width="5"/>
       <path d="M20 60 C14 84 26 96 18 118 M60 62 C56 90 66 104 58 146 M100 60 C106 82 94 98 102 120" stroke="#e8f0ff" stroke-opacity=".55" stroke-width="1.6"/>
     </g>
     <g class="jb">
       <path d="M8 62 C8 -2 112 -2 112 62 C100 54 88 66 76 58 C66 66 54 66 44 58 C32 66 20 54 8 62Z" fill="#9fb8ff" fill-opacity=".3" stroke="#cfe0ff" stroke-opacity=".6" stroke-width="1.5"/>
       <path d="M22 50 C22 22 48 9 64 9" stroke="#f0f6ff" stroke-opacity=".75" stroke-width="3.2" fill="none" stroke-linecap="round"/>
       <g fill="#f0b8ff" fill-opacity=".38"><circle cx="50" cy="38" r="9"/><circle cx="70" cy="38" r="9"/><circle cx="50" cy="52" r="8"/><circle cx="70" cy="52" r="8"/></g>
       <path class="gl" d="M8 62 C20 54 32 66 44 58 C54 66 66 66 76 58 C88 66 100 54 112 62" stroke="#bfe8ff" stroke-width="2.4" fill="none"/>
     </g>`,
  );

/** A squid, side view, mantle to the left and arms trailing right. */
export const squid = (): string =>
  svg(
    '0 0 190 64',
    `<path d="M3 32 L28 9 C37 18 37 46 28 55Z" fill="#9a4658"/>
     <path d="M18 32 C44 8 96 11 118 30 C96 51 44 56 18 32Z" fill="#c25f6c"/>
     <path d="M34 25 C60 13 92 17 108 27" stroke="#f5b5b0" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-opacity=".85"/>
     <path d="M116 27 C140 20 166 27 188 22 M116 33 C140 36 166 40 188 42 M116 30 C138 27 160 31 184 31" stroke="#a24d5d" stroke-width="3.4" fill="none" stroke-linecap="round"/>
     <g fill="#ffd9c8" fill-opacity=".6"><circle cx="52" cy="30" r="2.2"/><circle cx="70" cy="34" r="2"/><circle cx="82" cy="26" r="2.2"/><circle cx="94" cy="33" r="1.8"/><circle cx="62" cy="40" r="1.6"/></g>
     <circle cx="106" cy="30" r="5" fill="#f6e6d2"/><circle cx="107.4" cy="30.2" r="2.4" fill="#1a0a10"/>`,
  );
