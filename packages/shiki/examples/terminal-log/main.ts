// A build log written with ANSI escape codes, highlighted by Shiki's special `ansi` language as it scrolls in
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// ESC[…m codes: 1 bold, 2 dim, 3x/9x foreground colours, 4x background, 0 reset.
const E = '\x1b[';
const log = [
  `${E}1m$ pnpm build${E}0m`,
  `${E}2m> vite build --mode production${E}0m`,
  `${E}36mvite v8.3.8${E}0m ${E}32mbuilding for production...${E}0m`,
  `${E}32m✓${E}0m 1284 modules transformed.`,
  `${E}33m(!) Some chunks are larger than 500 kB after minification.${E}0m`,
  `${E}2mdist/${E}0m${E}36massets/index-4f2a.js${E}0m   ${E}1m512.40 kB${E}0m ${E}2m│ gzip: 148.11 kB${E}0m`,
  `${E}2mdist/${E}0m${E}35massets/index-9c1e.css${E}0m   ${E}1m18.02 kB${E}0m ${E}2m│ gzip: 4.20 kB${E}0m`,
  `${E}32m✓ built in 3.41s${E}0m`,
  '',
  `${E}1m$ pnpm test${E}0m`,
  ` ${E}32m✓${E}0m src/math.test.ts ${E}2m(12 tests) 8ms${E}0m`,
  ` ${E}32m✓${E}0m src/parse.test.ts ${E}2m(31 tests) 22ms${E}0m`,
  ` ${E}31m✗${E}0m src/date.test.ts ${E}2m(9 tests | 1 failed) 15ms${E}0m`,
  `   ${E}41;97m FAIL ${E}0m ${E}31mformats leap days${E}0m`,
  `     ${E}31m- Expected${E}0m  ${E}2m"2028-02-29"${E}0m`,
  `     ${E}32m+ Received${E}0m  ${E}2m"2028-03-01"${E}0m`,
  '',
  ` ${E}1mTest Files${E}0m  ${E}31m1 failed${E}0m | ${E}32m2 passed${E}0m ${E}2m(3)${E}0m`,
  ` ${E}1m     Tests${E}0m  ${E}31m1 failed${E}0m | ${E}32m51 passed${E}0m ${E}2m(52)${E}0m`,
  `${E}4;94mreport: build/reports/1284.html${E}0m`,
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const term = stage.pane('tl-term');

  const show = async (lines: number) => {
    // `ansi` turns the escape codes into colours from the theme's terminal palette.
    const html = await codeToHtml(log.slice(0, lines).join('\n'), { lang: 'ansi', theme: 'github-dark' });
    if (stage.disposed) return;
    stage.show(term, html);
    const pre = term.querySelector('pre');
    if (pre) pre.scrollTop = pre.scrollHeight;
  };

  stage.say('The same text in a real terminal shows these colours; Shiki reads the escape codes instead of printing them.');
  stage.play(async () => {
    for (;;) {
      for (let n = 1; n <= log.length; n++) {
        await show(n);
        await stage.wait(n === log.length ? 2600 : 260);
      }
    }
  });

  return stage.dispose;
};

export default mount;
