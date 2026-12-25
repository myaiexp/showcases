// Scaffolds packages/<pkg>/examples/<slug>/ with metadata, mount and scoped CSS
// Usage: pnpm new-example <pkg> <slug> "<Title>" "<Section>"   (a reference example, meta.ts)
//        pnpm new-showcase <pkg> <slug> "<Title>"               (a showcase, showcase.ts)
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { exampleFiles, parseArgs } from './new-example/files.ts';

function main(): void {
  const example = parseArgs(process.argv.slice(2));
  const { pkg, slug } = example;
  const pkgDir = join(import.meta.dirname, '..', 'packages', pkg);
  if (!existsSync(join(pkgDir, 'package.ts'))) throw new Error(`no package ${pkg}: run pnpm new-package first`);
  const dir = join(pkgDir, 'examples', slug);
  if (existsSync(dir)) throw new Error(`${dir} already exists`);
  mkdirSync(dir, { recursive: true });
  rmSync(join(pkgDir, 'examples', '.gitkeep'), { force: true });

  const files = exampleFiles(example, new Date().toISOString().slice(0, 10));
  for (const [name, text] of files) writeFileSync(join(dir, name), text);
  const names = files.map(([name]) => name);
  console.log(`Created packages/${pkg}/examples/${slug}/ (${names.join(', ')}).
Fill summary, tags and docs in ${names[0]}; the integrity test fails until docs names a vendored file.`);
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
