// Vite plugin: serves and copies the static folders CesiumJS loads at run time
import { createReadStream } from 'node:fs';
import { cp, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize, sep } from 'node:path';
import type { Plugin } from 'vite';

/**
 * CesiumJS loads its web workers, Natural Earth imagery, sky box, star catalogue and widget
 * images at run time from `CESIUM_BASE_URL` (its README, "Getting started"; the docs'
 * OfflineGuide). Vite only bundles what is imported, so these four folders of
 * `cesium/Build/Cesium` are served at `/cesium/` by the dev server and copied to
 * `<outDir>/cesium/` by the build. packages/cesium/shared/setup.ts points the base URL there.
 */
export const CESIUM_URL_DIR = 'cesium';
export const CESIUM_FOLDERS = ['Workers', 'Assets', 'Widgets', 'ThirdParty'] as const;

const TYPES: Record<string, string> = {
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.ktx2': 'image/ktx2',
  '.glb': 'model/gltf-binary',
};

/** The `Build/Cesium` folder of the installed package. */
export function cesiumBuildDir(): string {
  const require = createRequire(import.meta.url);
  return join(dirname(require.resolve('cesium/package.json')), 'Build', 'Cesium');
}

/**
 * `/cesium/Workers/x.js?v=1` → the file under `root`, or null when the path is outside the four
 * folders or climbs out of `root`.
 */
export function resolveAssetPath(root: string, urlPath: string): string | null {
  const prefix = `/${CESIUM_URL_DIR}/`;
  if (!urlPath.startsWith(prefix)) return null;
  const rel = decodeURIComponent(urlPath.slice(prefix.length).split(/[?#]/)[0]!);
  const top = rel.split('/')[0];
  if (!CESIUM_FOLDERS.includes(top as (typeof CESIUM_FOLDERS)[number])) return null;
  const file = normalize(join(root, rel));
  return file.startsWith(root + sep) ? file : null;
}

export function cesiumAssets(): Plugin {
  let outDir = 'dist';
  return {
    name: 'cesium-assets',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    configureServer(server) {
      const root = cesiumBuildDir();
      server.middlewares.use((req, res, next) => {
        const file = resolveAssetPath(root, req.url ?? '');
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
      const root = cesiumBuildDir();
      for (const folder of CESIUM_FOLDERS) {
        await cp(join(root, folder), join(outDir, CESIUM_URL_DIR, folder), { recursive: true });
      }
    },
  };
}
