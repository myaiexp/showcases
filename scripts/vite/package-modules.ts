// Vite plugin: each package's metadata, mounts and sources as lazy modules
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

/**
 * Why this exists: src/registry.ts used to glob every example's files itself, 80,000 lazy imports.
 *
 * - The app entry listed them all, 15 MB that every visitor parsed before the first page (idea
 *   #10085), and a dev server read that module again after each edit (idea #9021). Now the app
 *   names each package's modules, and a package's list loads when something in it is opened.
 * - One lazy import per meta.ts became one request per example: harfbuzzjs (tegaki) and
 *   @rose-lang/wasm (penrose) have a top-level await, and Rolldown then gives every lazily imported
 *   module a chunk of its own that re-exports from its group (idea #8928). So a package's metadata
 *   is imported eagerly by one module.
 *
 * Every body is Vite's own glob, so an example added or removed in pnpm dev reaches it.
 */
const BODIES: Record<string, string> = {
  metas: "import.meta.glob('./examples/*/meta.ts', { eager: true, import: 'default' })",
  showcases: "import.meta.glob('./examples/*/showcase.ts', { eager: true, import: 'default' })",
  mounts: "import.meta.glob('./examples/*/main.ts', { import: 'default' })",
  // .c, .h: a package compiled from C to WebAssembly (raylib) shows the C that was compiled.
  // .html: a package whose examples are HTML documents (HyperFrames compositions) shows that HTML.
  sources: "import.meta.glob('./examples/*/*.{ts,tsx,css,c,h,glsl,html}', { query: '?raw', import: 'default' })",
};
const ID = /\/package\.ts\?(metas|showcases|mounts|sources)$/;

const COUNTS = 'virtual:example-counts';
const COUNTS_ID = `\0${COUNTS}`;
/** The files counted: which one an example has says whether it is a reference example or a showcase. */
const META_PATH = /\/packages\/[^/]+\/examples\/[^/]+\/(meta|showcase)\.ts$/;

const dirsIn = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    : [];

/** How many examples of each kind every package has, read from disk so the app lists none of them. */
function countExamples(root: string): Record<string, { reference: number; showcase: number }> {
  const packages = path.join(root, 'packages');
  return Object.fromEntries(
    dirsIn(packages).map((pkg) => {
      const examples = path.join(packages, pkg, 'examples');
      const slugs = dirsIn(examples);
      const having = (file: string): number => slugs.filter((ex) => existsSync(path.join(examples, ex, file))).length;
      return [pkg, { reference: having('meta.ts'), showcase: having('showcase.ts') }];
    }),
  );
}

export function packageModules(): Plugin {
  let root = '';
  return {
    name: 'package-modules',
    configResolved(config) {
      root = config.root;
    },
    resolveId: (id) => (id === COUNTS ? COUNTS_ID : null),
    load(id) {
      if (id === COUNTS_ID) return `export default ${JSON.stringify(countExamples(root))};`;
      const body = BODIES[ID.exec(id)?.[1] ?? ''];
      return body ? `export default ${body};` : null;
    },
    hotUpdate({ type, file, modules }) {
      if (type === 'update' || !META_PATH.test(file)) return;
      const counts = this.environment.moduleGraph.getModuleById(COUNTS_ID);
      return counts ? [...modules, counts] : undefined;
    },
  };
}
