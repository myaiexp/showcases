// Vendors official docs per docs/SOURCE.json and writes docs/MANIFEST.json
// Usage: pnpm vendor-docs <pkg>
import { join } from 'node:path';
import { fetchHtml, fetchPages, vendorGit } from './vendor/fetchers.ts';
import { vendorPackage } from './vendor/vendor-package.ts';

async function main(): Promise<void> {
  const pkg = process.argv[2];
  if (!pkg || !/^[a-z0-9][a-z0-9-]*$/.test(pkg)) throw new Error('usage: pnpm vendor-docs <pkg-slug>');
  const pkgDir = join(import.meta.dirname, '..', 'packages', pkg);
  const source = await vendorPackage(pkgDir, { vendorGit, fetchPages, fetchHtml });
  console.log(`packages/${pkg}/docs updated (redistribute: ${source.redistribute})`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
