// The files new-example and new-package write, on disk: they type-check and load as the app reads them
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, expect, it } from 'vitest';
import type { ExampleMeta, PackageDef, ShowcaseMeta } from '../src/types.ts';
import { writeScopedTsconfig } from './check/tsconfig.ts';
import { exampleFiles } from './new-example/files.ts';
import { packageFile } from './new-package/package-file.ts';
import { starterStage } from './new-package/starter.ts';

const ROOT = join(import.meta.dirname, '..');
const TODAY = '2026-01-02';
const TITLE = 'It\'s "quoted", `ticked` ${x} \\ // and /* open';
let dir: string;
let config: string;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'scaffold-types-'));
  const write = (folder: string, files: [string, string][]): void => {
    mkdirSync(join(dir, folder), { recursive: true });
    for (const [name, text] of files) writeFileSync(join(dir, folder, name), text);
  };
  const example = { pkg: 'my-lib', title: TITLE };
  write('reference', exampleFiles({ ...example, slug: 'reference', section: 'Basics' }, TODAY));
  write('showcase', exampleFiles({ ...example, slug: 'showcase', section: undefined }, TODAY));
  write('package', [
    [
      'package.ts',
      packageFile({ npm: 'my-lib', description: TITLE, category: 'Data/Viz', homepage: 'https://x.dev', repo: '', today: TODAY }),
    ],
    ['stage.ts', starterStage('my-lib')],
  ]);
  config = writeScopedTsconfig(ROOT, `scaffold-${process.pid}`, [relative(ROOT, dir), 'src/**/*.d.ts']);
});

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
  rmSync(config, { force: true });
});

const load = async <T>(path: string): Promise<T> => ((await import(join(dir, path))) as { default: T }).default;

it('type-checks against the contracts in src/', () => {
  const tsc = spawnSync(join(ROOT, 'node_modules', '.bin', 'tsc'), ['--noEmit', '-p', config], {
    encoding: 'utf8',
  });
  expect(tsc.stdout + tsc.stderr).toBe('');
  expect(tsc.status).toBe(0);
});

it('gives each metadata file the title and section it was asked for', async () => {
  expect(await load<ExampleMeta>('reference/meta.ts')).toMatchObject({ title: TITLE, section: 'Basics', provenance: 'pure', added: TODAY });
  const showcase = await load<ShowcaseMeta>('showcase/showcase.ts');
  expect(showcase).toMatchObject({ title: TITLE, added: TODAY });
  expect(Object.keys(showcase)).not.toContain('section');
  expect((await load<PackageDef>('package/package.ts')).tagline).toBe(TITLE);
});
