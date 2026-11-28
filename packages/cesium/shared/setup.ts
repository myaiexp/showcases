// CesiumJS page setup: asset base URL, widget CSS, the offline base layer
import { buildModuleUrl, ImageryLayer, TileMapServiceImageryProvider } from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';

/**
 * Cesium loads web workers, the Natural Earth II imagery, the sky box and the star and
 * Earth-orientation tables from its base URL at run time. scripts/vite/cesium-assets.ts serves
 * them at `<base>/cesium/` in dev and copies them there in the build. Cesium reads the
 * `CESIUM_BASE_URL` global the first time it resolves a module URL (buildModuleUrl.js), which is
 * after this module has run. `buildModuleUrl.setBaseUrl` does the same but is missing from the
 * typings.
 */
declare global {
  var CESIUM_BASE_URL: string | undefined;
}
globalThis.CESIUM_BASE_URL = new URL(`${import.meta.env.BASE_URL}cesium/`, document.baseURI).href;

/**
 * The OfflineGuide's base layer: the low-resolution Natural Earth II imagery shipped in
 * `Assets/Textures/NaturalEarthII`. Every widget passes this (or `false`) as `baseLayer`,
 * because the default is Bing imagery through Cesium ion.
 */
export function naturalEarth(): ImageryLayer {
  return ImageryLayer.fromProviderAsync(
    TileMapServiceImageryProvider.fromUrl(buildModuleUrl('Assets/Textures/NaturalEarthII')),
  );
}
