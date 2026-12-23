// The package.ts text new-package writes, from npm registry metadata
import type { Category } from '../../src/types.ts';

export interface PackageFileInput {
  npm: string;
  /** Untrusted registry text: it must stay inside the comment and the string literal. */
  description: string;
  category: Category;
  homepage: string;
  repo: string;
  /** ISO date, YYYY-MM-DD. */
  today: string;
}

export function packageFile({ npm, description, category, homepage, repo, today }: PackageFileInput): string {
  // \s covers all four JavaScript line terminators, any of which would end the comment.
  const summary = description.replace(/\s+/g, ' ').trim().slice(0, 70);
  return `// ${npm}: ${summary}
import { definePackage } from '@/types.ts';

export default definePackage({
  name: ${JSON.stringify(npm)},
  npm: ${JSON.stringify(npm)},
  tagline: ${JSON.stringify(description)},
  category: ${JSON.stringify(category)},
  homepage: ${JSON.stringify(homepage)},
  docsUrl: ${JSON.stringify(homepage)},
  repo: ${JSON.stringify(repo)},
  added: '${today}',
  // The official docs' own chapter order, filled in after vendoring.
  sections: ['Basics'],
});
`;
}
