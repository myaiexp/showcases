// Vite plugin: serves and copies the static folders CesiumJS loads at run time
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { resolveStaticPath, staticDir } from './static-dir.ts';

/**
 * CesiumJS loads its web workers, Natural Earth imagery, sky box, star catalogue and widget
 * images at run time from `CESIUM_BASE_URL` (its README, "Getting started"; the docs'
 * OfflineGuide). Vite only bundles what is imported, so these four folders of
 * `cesium/Build/Cesium` are served at `/cesium/` by the dev server and copied to
 * `<outDir>/cesium/` by the build. packages/cesium/shared/setup.ts points the base URL there.
 */
export const CESIUM_URL_DIR = 'cesium';
export const CESIUM_FOLDERS = ['Workers', 'Assets', 'Widgets', 'ThirdParty'] as const;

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
  return resolveStaticPath({ urlDir: CESIUM_URL_DIR, folders: CESIUM_FOLDERS }, root, urlPath);
}

export function cesiumAssets(): Plugin {
  return staticDir({ name: 'cesium-assets', urlDir: CESIUM_URL_DIR, root: cesiumBuildDir, folders: CESIUM_FOLDERS });
}
