// The root tsconfig reader (JSONC) and the scoped tsconfigs written from it, in a temp root
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { packageInclude, rootInclude, rootPaths, writeScopedTsconfig } from './tsconfig.ts';

let root: string;

const tsconfig = (text: string): void => writeFileSync(join(root, 'tsconfig.json'), text);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'scoped-tsconfig-test-'));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

const JSONC = `// the root config
{
  /* a block
     comment, with "quotes" */
  "compilerOptions": {
    "strict": true, // trailing note
    "paths": {
      "@/*": ["./src/*"], // looks like a comment opener: /*
      "cdn": ["https://example.com/types.d.ts",],
    },
  },
  "include": ["src", "say \\"hi\\" // not a comment", "scripts",],
}
`;

describe('rootInclude', () => {
  it('reads through comments and trailing commas, leaving strings alone', () => {
    tsconfig(JSONC);
    expect(rootInclude(root)).toEqual(['src', 'say "hi" // not a comment', 'scripts']);
  });

  it('keeps a comma before a closing bracket that is inside a string', () => {
    tsconfig('{ "include": ["src/{a,}", "src/[b, ]",], }');
    expect(rootInclude(root)).toEqual(['src/{a,}', 'src/[b, ]']);
  });

  it('drops a trailing comma that a comment separates from its bracket', () => {
    tsconfig('{ "include": ["src", // last\n /* really */ ] }');
    expect(rootInclude(root)).toEqual(['src']);
  });

  it.each(['{}', '{ "include": "src" }', '{ "include": ["src", 1] }'])('throws for %s, which has no list to scope', (text) => {
    tsconfig(text);
    expect(() => rootInclude(root)).toThrow('tsconfig.json has no include list to scope');
  });
});

describe('rootPaths', () => {
  it('reads compilerOptions.paths, with // and /* inside strings intact', () => {
    tsconfig(JSONC);
    expect(rootPaths(root)).toEqual({ '@/*': ['./src/*'], cdn: ['https://example.com/types.d.ts'] });
  });

  it.each(['{}', '{ "compilerOptions": {} }'])('is empty for %s', (text) => {
    tsconfig(text);
    expect(rootPaths(root)).toEqual({});
  });
});

describe('writeScopedTsconfig', () => {
  const read = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

  it('extends the root tsconfig and includes absolute paths only', () => {
    const file = writeScopedTsconfig(root, 'vizzu', packageInclude('vizzu'));
    expect(file).toBe(join(root, 'node_modules/.cache/showcases-check/vizzu.json'));
    const include = [join(root, 'packages/vizzu'), join(root, 'src/**/*.d.ts')];
    expect(read(file)).toEqual({ extends: join(root, 'tsconfig.json'), include });
    expect(include.every((entry) => isAbsolute(entry))).toBe(true);
  });

  it('replaces the include list an earlier check wrote', () => {
    writeScopedTsconfig(root, 'core', ['src', 'scripts']);
    const file = writeScopedTsconfig(root, 'core', ['test']);
    expect(read(file)).toMatchObject({ include: [join(root, 'test')] });
  });
});
