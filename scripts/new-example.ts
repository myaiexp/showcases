// Scaffolds packages/<pkg>/examples/<slug>/ with metadata, mount and scoped CSS
// Usage: pnpm new-example <pkg> <slug> "<Title>" "<Section>"   (a reference example, meta.ts)
//        pnpm new-showcase <pkg> <slug> "<Title>"               (a showcase, showcase.ts)
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const USAGE = 'usage: pnpm new-example <pkg> <slug> "<Title>" "<Section>" | pnpm new-showcase <pkg> <slug> "<Title>"';

function metaFile(pkg: string, title: string, section: string | undefined, today: string): [string, string] {
  if (section === undefined) {
    return [
      'showcase.ts',
      `// ${pkg} showcase: ${title}
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: ${JSON.stringify(title)},
  summary: '',
  // The library APIs this piece composes.
  tags: [],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [],
  added: '${today}',
});
`,
    ];
  }
  return [
    'meta.ts',
    `// ${pkg} example: ${title}
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: ${JSON.stringify(title)},
  summary: '',
  section: ${JSON.stringify(section)},
  tags: [],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [],
  provenance: 'pure',
  added: '${today}',
});
`,
  ];
}

function main(): void {
  const args = process.argv.slice(2);
  const showcase = args[0] === '--showcase';
  const [pkg, slug, title, section] = showcase ? args.slice(1) : args;
  if (!pkg || !slug || !title || showcase === Boolean(section)) throw new Error(USAGE);
  for (const s of [pkg, slug]) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error(`slugs must be kebab-case: ${s}`);
  }
  if (/[\n\r]|\*\//.test(title)) throw new Error('title must be one line without */');
  const quoted = JSON.stringify(title);
  const pkgDir = join(import.meta.dirname, '..', 'packages', pkg);
  if (!existsSync(join(pkgDir, 'package.ts'))) throw new Error(`no package ${pkg}: run pnpm new-package first`);
  const dir = join(pkgDir, 'examples', slug);
  if (existsSync(dir)) throw new Error(`${dir} already exists`);
  mkdirSync(dir, { recursive: true });
  rmSync(join(pkgDir, 'examples', '.gitkeep'), { force: true });
  const today = new Date().toISOString().slice(0, 10);

  const [metaName, metaText] = metaFile(pkg, title, showcase ? undefined : section, today);
  writeFileSync(join(dir, metaName), metaText);
  writeFileSync(
    join(dir, 'main.ts'),
    `// ${title}
import type { Mount } from '@/types.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const box = document.createElement('div');
  box.className = 'box';
  box.textContent = preview ? ${quoted} : ${JSON.stringify(`${title} (full view)`)};
  el.append(box);

  return () => {
    // Stop every loop, timer, animation, sound and listener started above.
  };
};

export default mount;
`,
  );
  writeFileSync(
    join(dir, 'style.css'),
    `/* ${title}: styles, all nested under this example's own selector */
[data-example='${pkg}/${slug}'] {
  .box {
    color: var(--fg-1);
  }
}
`,
  );
  console.log(`Created packages/${pkg}/examples/${slug}/ (${metaName}, main.ts, style.css).
Fill summary, tags and docs in ${metaName}; the integrity test fails until docs names a vendored file.`);
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
