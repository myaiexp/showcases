// Tests for how the full check runs the whole-site build
import { describe, expect, it } from 'vitest';
import { buildCommand } from './build.ts';

const VITE = '/repo/node_modules/.bin/vite';

describe('buildCommand', () => {
  it('sends the build to another machine, never here, where build-lock can', () => {
    expect(buildCommand('  build-lock --check [--no-local] <command>\n', VITE)).toEqual(['build-lock', ['--check', '--no-local', 'vite', 'build']]);
  });
  it.each([null, '', '  build-lock tsc --noEmit\n'])('runs vite itself with a build-lock that says %j', (help) => {
    expect(buildCommand(help, VITE)).toEqual([VITE, ['build']]);
  });
});
