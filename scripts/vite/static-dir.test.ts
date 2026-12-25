// The build copies a static folder into its output directory, wherever that is
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ResolvedConfig } from 'vite';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { staticDir } from './static-dir.ts';

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'static-dir-'));
  mkdirSync(join(dir, 'library'));
  writeFileSync(join(dir, 'library', 'a.svg'), '<svg/>');
});

afterEach(() => rmSync(dir, { recursive: true, force: true }));

async function build(outDir: string): Promise<void> {
  const plugin = staticDir({ name: 'media', urlDir: 'media', root: () => join(dir, 'library') });
  (plugin.configResolved as (config: ResolvedConfig) => void)({ root: join(dir, 'repo'), build: { outDir } } as ResolvedConfig);
  await (plugin.writeBundle as () => Promise<void>)();
}

it('copies into an outDir relative to the repo', async () => {
  await build('dist');
  expect(existsSync(join(dir, 'repo/dist/media/a.svg'))).toBe(true);
});

it('copies into an absolute outDir as it is, not to the same path inside the repo', async () => {
  const out = join(dir, 'elsewhere');
  await build(out);
  expect(existsSync(join(out, 'media/a.svg'))).toBe(true);
  expect(existsSync(join(dir, 'repo'))).toBe(false);
});
