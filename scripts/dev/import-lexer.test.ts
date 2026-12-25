// Dev server: reading a module's import specifiers compiles no code through eval
import { Session } from 'node:inspector/promises';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, type ViteDevServer } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';

/**
 * Why this exists: Vite's bundled es-module-lexer (2.x) turned each quoted specifier into a
 * string with `(0, eval)(code.slice(…))`. V8 keeps every eval'd source in its compilation
 * cache, and each was a slice of the whole module, so each kept that module's code alive.
 * src/registry.ts expanded to 80k imports and was re-read after every example edit or add,
 * so the dev server kept a copy per re-read until it ran out of heap (idea #8789).
 * patches/vite@8.3.8.patch unescapes plain literals without eval.
 */

const CONFIG = fileURLToPath(new URL('../../vite.config.ts', import.meta.url));
const IMPORTS = 200;

let root: string;
let server: ViteDevServer;

function write(rel: string, text: string): void {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

beforeAll(async () => {
  root = mkdtempSync(path.join(tmpdir(), 'showcases-lexer-'));
  write('index.html', '<!doctype html>');
  const lines: string[] = [];
  for (let i = 0; i < IMPORTS; i++) {
    write(`items/m${i}.ts`, `export default ${i};`);
    // Side-effect imports, because the TypeScript transform drops unused bindings.
    lines.push(i % 2 ? `import '/items/m${i}.ts';` : `export const d${i} = () => import("/items/m${i}.ts");`);
  }
  write('src/many.ts', `${lines.join('\n')}\n`);
  // An escaped specifier still has to come out as the path it spells.
  write('src/escaped.ts', "import a from '/items/\\u006d1.ts';\nimport b from \"/items/m3\\x2ets\";\nexport { a, b };\n");
  server = await createServer({
    configFile: CONFIG,
    root,
    logLevel: 'silent',
    server: { watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

afterAll(async () => {
  await server.close();
  rmSync(root, { recursive: true, force: true });
});

it("compiles no eval'd script per import while transforming a module", async () => {
  const session = new Session();
  session.connect();
  let evals = 0;
  session.on('Debugger.scriptParsed', ({ params }) => {
    if (!params.url && params.stackTrace?.callFrames.some((f) => f.url.includes('/vite/dist/'))) evals++;
  });
  try {
    await session.post('Debugger.enable');
    await session.post('Debugger.setAsyncCallStackDepth', { maxDepth: 1 });
    const result = await server.environments.client.transformRequest('/src/many.ts');
    expect(result?.code).toContain('/items/m199.ts');
  } finally {
    session.disconnect();
  }
  expect(evals).toBe(0);
});

it('still reads escaped specifiers as the paths they spell', async () => {
  const result = await server.environments.client.transformRequest('/src/escaped.ts');
  expect(result?.code).toContain('/items/m1.ts');
  expect(result?.code).toContain('/items/m3.ts');
});
