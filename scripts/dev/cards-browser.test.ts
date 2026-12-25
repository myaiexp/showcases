// The snapshot's browser renders WebGL unless the caller chose its own Chrome flags
import { expect, it } from 'vitest';
import { browserEnv, noWebglMessage, SOFTWARE_WEBGL } from './cards-browser.ts';

const ARGS = 'CHROME_DEVTOOLS_AXI_CHROME_ARGS';

it('gives Chrome software WebGL when the caller set no flags', () => {
  expect(browserEnv({ PATH: '/bin' }, 7)).toEqual({
    PATH: '/bin',
    CHROME_DEVTOOLS_AXI_SESSION: 'cards-snapshot-7',
    [ARGS]: SOFTWARE_WEBGL,
  });
  expect(browserEnv({ [ARGS]: '' }, 7)[ARGS]).toBe(SOFTWARE_WEBGL);
});

it('leaves the caller’s own flags alone, for a machine with a GPU', () => {
  expect(browserEnv({ [ARGS]: '--use-angle=gl' }, 7)[ARGS]).toBe('--use-angle=gl');
});

it('says which flags left the browser without WebGL', () => {
  expect(noWebglMessage({ [ARGS]: '--disable-gpu' })).toMatch(/no WebGL.*--disable-gpu/);
});
