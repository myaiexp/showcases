// Serves a package folder in the dev server and copies it into the build
import { createReadStream } from 'node:fs';
import { cp, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

const TYPES: Record<string, string> = {
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.ktx2': 'image/ktx2',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.cur': 'image/x-icon',
};

export interface StaticDir {
  /** Plugin name. */
  name: string;
  /** URL folder under the app's base, without slashes: `cesium` → `/cesium/…`. */
  urlDir: string;
  /** Absolute folder whose files are served (resolved lazily: the package may be absent in a test). */
  root: () => string;
  /** Top-level entries of `root` that may be served and are copied; every entry when unset. */
  folders?: readonly string[];
}

/**
 * `/<urlDir>/a/b.js?v=1` → the file under `root`, or null when the path is outside `folders`
 * (when given) or climbs out of `root`.
 */
export function resolveStaticPath(dir: Pick<StaticDir, 'urlDir' | 'folders'>, root: string, urlPath: string): string | null {
  const prefix = `/${dir.urlDir}/`;
  if (!urlPath.startsWith(prefix)) return null;
  const rel = decodeURIComponent(urlPath.slice(prefix.length).split(/[?#]/)[0]!);
  if (dir.folders && !dir.folders.includes(rel.split('/')[0]!)) return null;
  const file = normalize(join(root, rel));
  return file.startsWith(root + sep) ? file : null;
}

export function staticDir(dir: StaticDir): Plugin {
  let outDir = 'dist';
  return {
    name: dir.name,
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      const root = dir.root();
      server.middlewares.use((req, res, next) => {
        const file = resolveStaticPath(dir, root, req.url ?? '');
        if (!file) return next();
        stat(file).then(
          (s) => {
            if (!s.isFile()) return next();
            res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
            res.setHeader('Content-Length', s.size);
            createReadStream(file).pipe(res);
          },
          () => next(),
        );
      });
    },
    async writeBundle() {
      const root = dir.root();
      for (const entry of dir.folders ?? ['.']) {
        await cp(join(root, entry), join(outDir, dir.urlDir, entry), { recursive: true });
      }
    },
  };
}
