// The Cesium asset plugin maps /cesium/<folder>/… to the package's Build/Cesium and nothing else
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CESIUM_FOLDERS, cesiumBuildDir, resolveAssetPath } from './cesium-assets.ts';

describe('cesium assets', () => {
  const root = cesiumBuildDir();

  it('finds every folder it serves in the installed package', () => {
    for (const folder of CESIUM_FOLDERS) expect(existsSync(join(root, folder))).toBe(true);
    expect(existsSync(join(root, 'Assets/Textures/NaturalEarthII/tilemapresource.xml'))).toBe(true);
  });

  it('maps a served path to its file, dropping the query', () => {
    expect(resolveAssetPath(root, '/cesium/Workers/createVerticesFromHeightmap.js?x=1')).toBe(
      join(root, 'Workers/createVerticesFromHeightmap.js'),
    );
  });

  it('refuses other paths and climbs out of the root', () => {
    expect(resolveAssetPath(root, '/cesium/Cesium.js')).toBeNull();
    expect(resolveAssetPath(root, '/cesium/Assets/../../../package.json')).toBeNull();
    expect(resolveAssetPath(root, '/cesium/Assets/%2e%2e/%2e%2e/x')).toBeNull();
    expect(resolveAssetPath(root, '/src/main.ts')).toBeNull();
  });
});
