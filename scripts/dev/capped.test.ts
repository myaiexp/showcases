// Dev processes run in a memory-capped scope of their own, first in line for the OOM killer
import { expect, it } from 'vitest';
import { cappedCommand, type Cap } from './capped.ts';

const cap: Cap = { unit: 'showcases-dev-vite', memoryMax: '6G', swapMax: '1G' };
const argv = ['node', 'vite.js', '--port', '5173'];

it('wraps the command in its own capped systemd scope with a raised OOM score', () => {
  expect(cappedCommand(argv, cap, { systemdRun: true, choom: true }, 42)).toEqual([
    'systemd-run',
    '--user',
    '--scope',
    '--quiet',
    '--collect',
    '--unit=showcases-dev-vite-42',
    '-p',
    'MemoryMax=6G',
    '-p',
    'MemorySwapMax=1G',
    'choom',
    '-n',
    '500',
    '--',
    ...argv,
  ]);
});

it('still raises the OOM score where there is no user systemd', () => {
  expect(cappedCommand(argv, cap, { systemdRun: false, choom: true }, 42)).toEqual(['choom', '-n', '500', '--', ...argv]);
});

it('runs the command as is with neither tool', () => {
  expect(cappedCommand(argv, cap, { systemdRun: false, choom: false }, 42)).toEqual(argv);
});
