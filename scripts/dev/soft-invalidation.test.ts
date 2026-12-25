// Re-reading a module after an edit looks its imports up once, however many it has (patches/vite@8.3.8.patch)
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer, type ViteDevServer } from 'vite';
import { afterEach, beforeEach, expect, it } from 'vitest';

const COUNT = 40;
let root: string;
let server: ViteDevServer;

beforeEach(async () => {
  root = mkdtempSync(path.join(tmpdir(), 'showcases-soft-'));
  const names = Array.from({ length: COUNT }, (_, i) => `m${i}`);
  for (const n of names) writeFileSync(path.join(root, `${n}.js`), `export default '${n}';\n`);
  writeFileSync(path.join(root, 'owner.js'), `${names.map((n) => `import ${n} from './${n}.js';`).join('\n')}\nexport default [${names.join(', ')}];\n`);
  server = await createServer({
    configFile: false,
    root,
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null, ws: false, preTransformRequests: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
});

afterEach(async () => {
  await server.close();
  rmSync(root, { recursive: true, force: true });
});

it('stamps the edited import and walks the import list a fixed number of times', async () => {
  const env = server.environments.client;
  await env.transformRequest('/owner.js');
  await env.transformRequest('/m7.js');
  const owner = (await env.moduleGraph.getModuleByUrl('/owner.js'))!;
  const edited = (await env.moduleGraph.getModuleByUrl('/m7.js'))!;

  let steps = 0;
  owner.importedModules = new (class extends Set<typeof edited> {
    override *[Symbol.iterator](): SetIterator<typeof edited> {
      for (const m of super.values()) {
        steps++;
        yield m;
      }
    }
  })(owner.importedModules);

  env.moduleGraph.invalidateModule(edited, new Set(), Date.now(), true);
  const { code } = (await env.transformRequest('/owner.js'))!;
  expect(code.match(/\?t=\d+/g)).toHaveLength(1);
  expect(code).toMatch(/\/m7\.js\?t=\d+/);
  // One scan per import would take COUNT * (COUNT + 1) / 2 steps; src/registry.ts has about 80,000 imports.
  expect(steps).toBeLessThanOrEqual(2 * COUNT);
});
