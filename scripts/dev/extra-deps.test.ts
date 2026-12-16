// Dependencies found at run time, kept per worktree so the next bundle includes them
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { addExtraDep, readExtraDeps } from './extra-deps.ts';

let root: string;

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'extra-deps-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

it('is empty until something is added', () => {
  expect(readExtraDeps(root)).toEqual([]);
});

it('keeps each id once, sorted', () => {
  addExtraDep(root, 'zod/mini');
  addExtraDep(root, 'three/addons/x.js');
  addExtraDep(root, 'zod/mini');
  expect(readExtraDeps(root)).toEqual(['three/addons/x.js', 'zod/mini']);
});

it('reads an unreadable file as empty rather than failing the config', () => {
  mkdirSync(path.join(root, 'node_modules', '.vite'), { recursive: true });
  writeFileSync(path.join(root, 'node_modules', '.vite', 'showcases-extra-deps.json'), '{not json');
  expect(readExtraDeps(root)).toEqual([]);
});
