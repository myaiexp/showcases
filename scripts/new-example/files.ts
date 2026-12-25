// The arguments new-example takes and the starter files it writes for them

const USAGE = 'usage: pnpm new-example <pkg> <slug> "<Title>" "<Section>" | pnpm new-showcase <pkg> <slug> "<Title>"';

export interface NewExample {
  pkg: string;
  slug: string;
  title: string;
  /** The docs section of a reference example; undefined makes it a showcase. */
  section: string | undefined;
}

/** Reads the command line (after the script's name); throws on anything the starter files can't hold. */
export function parseArgs(argv: readonly string[]): NewExample {
  const showcase = argv[0] === '--showcase';
  const [pkg, slug, title, section, ...extra] = showcase ? argv.slice(1) : argv;
  // An extra word is a title left unquoted: its second word would be taken for the section.
  if (!pkg || !slug || !title || showcase === Boolean(section) || extra.length > 0) throw new Error(USAGE);
  for (const s of [pkg, slug]) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error(`slugs must be kebab-case: ${s}`);
  }
  // The title goes into comments, which all four JavaScript line terminators end.
  if (/[\n\r\u2028\u2029]|\*\//.test(title)) throw new Error('title must be one line without */');
  return { pkg, slug, title, section };
}

function metaFile({ pkg, title, section }: NewExample, today: string): [string, string] {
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

/** The starter files as [name, text], the metadata file first. `today` is an ISO date, YYYY-MM-DD. */
export function exampleFiles(example: NewExample, today: string): [string, string][] {
  const { pkg, slug, title } = example;
  return [
    metaFile(example, today),
    [
      'main.ts',
      `// ${title}
import type { Mount } from '@/types.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const box = document.createElement('div');
  box.className = 'box';
  box.textContent = preview ? ${JSON.stringify(title)} : ${JSON.stringify(`${title} (full view)`)};
  el.append(box);

  return () => {
    // Stop every loop, timer, animation, sound and listener started above.
  };
};

export default mount;
`,
    ],
    [
      'style.css',
      `/* ${title}: styles, all nested under this example's own selector */
[data-example='${pkg}/${slug}'] {
  .box {
    color: var(--fg-1);
  }
}
`,
    ],
  ];
}
