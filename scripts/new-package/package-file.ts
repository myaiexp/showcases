// The package.ts text new-package writes, and the repo link in it, from npm registry metadata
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

/** The registry's `repository` field. */
export type Repository = { url?: string } | string;

/** The repository's web page: the registry gives a git remote, which a browser can't open. '' when it names none. */
export function repoUrl(repository: Repository | undefined): string {
  const raw = typeof repository === 'string' ? repository : (repository?.url ?? '');
  return raw
    .replace(/^git\+/, '')
    .replace(/^git@([^:/]+):/, 'https://$1/')
    .replace(/^(?:git|ssh|https?):\/\/(?:[^@/]+@)?/, 'https://')
    .replace(/\.git$/, '');
}
