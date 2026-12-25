// The browser cards-snapshot.ts drives: its environment, and the check that it renders WebGL

const ARGS = 'CHROME_DEVTOOLS_AXI_CHROME_ARGS';

/** Renders WebGL on the CPU. caxi's Chrome creates no WebGL context without these. */
export const SOFTWARE_WEBGL = '--enable-unsafe-swiftshader --use-angle=swiftshader';

type Env = Record<string, string | undefined>;

/** caxi's environment for one run: a browser of its own, with WebGL unless the caller set Chrome flags. */
export function browserEnv(env: Env, pid: number): Env {
  return { ...env, CHROME_DEVTOOLS_AXI_SESSION: `cards-snapshot-${pid}`, [ARGS]: env[ARGS] || SOFTWARE_WEBGL };
}

/**
 * Asked of the browser itself, because each library words a missing context its own way, and
 * some only fail later on a null. A bare expression: caxi eval refuses a wrapped function.
 */
export const WEBGL_PROBE = "JSON.stringify({ webgl: document.createElement('canvas').getContext('webgl2') !== null })";

/**
 * Without WebGL every WebGL card throws, before and after alike, so the two snapshots compare
 * clean having tested nothing (idea #9250). The run stops instead.
 */
export const noWebglMessage = (env: Env): string =>
  `the browser has no WebGL, so WebGL cards would fail in every snapshot alike. Its Chrome flags (${ARGS}): ${env[ARGS]}`;
