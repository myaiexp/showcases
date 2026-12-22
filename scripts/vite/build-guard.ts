// Vite plugin that refuses the whole-site build on a machine too small for it
import { totalmem } from 'node:os';
import type { Plugin } from 'vite';

/** The build peaked at 18.9 GB on 2026-12-22; a 16 GB machine swaps for over an hour and dies. */
const MIN_BUILD_BYTES = 24 * 1024 ** 3;

/** Why this machine may not run `command`, or null when it may. CI builds on its own runner on every land. */
export function buildRefusal(command: 'build' | 'serve', memory: number, env: Record<string, string | undefined>): string | null {
  if (command !== 'build' || memory >= MIN_BUILD_BYTES) return null;
  if (env['CI'] || env['SHOWCASES_BUILD_HERE'] === '1') return null;
  return [
    `The whole-site build needs about 19 GB of memory and this machine has ${Math.round(memory / 1024 ** 3)}.`,
    'To see whether it passes, run it on another machine: build-lock --check --no-local vite build',
    'To look at pages, use pnpm dev. SHOWCASES_BUILD_HERE=1 builds here anyway.',
  ].join('\n');
}

export const buildGuard: Plugin = {
  name: 'build-guard',
  config(_config, { command, isPreview }) {
    const refusal = isPreview ? null : buildRefusal(command, totalmem(), process.env);
    if (refusal) throw new Error(refusal);
  },
};
