// Swaps the docs' jsDelivr script URLs in a composition for bundled copies
//
// A composition is written as the docs write it, with `<script src="https://cdn.jsdelivr.net/npm/
// gsap@3.15.1/dist/gsap.min.js">`. Before the player sees it, `localize()` swaps each such URL for
// the same file from node_modules, so nothing is fetched from a CDN. A file missing from `LIBS`
// throws, naming the URL; add a row here. The version written in the URL must be the installed
// one (`test/hyperframes-offline.test.ts` checks), so the reader sees what actually runs.
import gsapUrl from 'gsap/dist/gsap.min.js?url';
import customEaseUrl from 'gsap/dist/CustomEase.min.js?url';
import motionPathUrl from 'gsap/dist/MotionPathPlugin.min.js?url';
// animejs, d3, three and shader-transitions list no deep files in package.json `exports`, so
// those are imported by their path under the project root.
import animeUrl from '/node_modules/animejs/dist/bundles/anime.umd.min.js?url';
import d3Url from '/node_modules/d3/dist/d3.min.js?url';
import shaderTransitionsUrl from '/node_modules/@hyperframes/shader-transitions/dist/index.global.js?url';

/** jsDelivr path without the version (`<package>/<file>`) → a URL the page serves itself. */
const LIBS: Record<string, () => string | Promise<string>> = {
  'gsap/dist/gsap.min.js': () => gsapUrl,
  'gsap/dist/CustomEase.min.js': () => customEaseUrl,
  'gsap/dist/MotionPathPlugin.min.js': () => motionPathUrl,
  'animejs/dist/bundles/anime.umd.min.js': () => animeUrl,
  'd3/dist/d3.min.js': () => d3Url,
  '@hyperframes/shader-transitions/dist/index.global.js': () => shaderTransitionsUrl,
  // three's module build imports './three.core.js', which a hashed asset URL cannot resolve, so
  // both files become blob: modules (made once per page, loaded only by examples that use three).
  'three/build/three.module.js': () => threeModuleUrl(),
};

/** Every jsDelivr npm URL, captured as package (scoped or not), version and file path. */
export const CDN_URL = /https:\/\/cdn\.jsdelivr\.net\/npm\/((?:@[\w.-]+\/)?[\w.-]+)@([\w.-]+)\/([\w./-]+)/g;

/** The `<package>/<file>` keys `localize()` knows, for the offline test. */
export const LIB_KEYS: readonly string[] = Object.keys(LIBS);

let three: Promise<string> | undefined;
function threeModuleUrl(): Promise<string> {
  three ??= Promise.all([
    import('/node_modules/three/build/three.core.js?raw'),
    import('/node_modules/three/build/three.module.js?raw'),
  ]).then(([core, mod]) => {
    const coreUrl = URL.createObjectURL(new Blob([core.default], { type: 'text/javascript' }));
    const code = mod.default.replaceAll("'./three.core.js'", JSON.stringify(coreUrl));
    return URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  });
  return three;
}

/** Any absolute http(s) URL other than a jsDelivr one, an XML namespace or a blob: URL. */
const REMOTE = /(?<!blob:)https?:\/\/(?!www\.w3\.org\/)[^\s"'`)<>]+/;

/**
 * The composition with every jsDelivr URL pointed at a bundled file. Throws on a jsDelivr file
 * that is not bundled and on any other remote URL, so an example can never reach the network.
 */
export async function localize(html: string): Promise<string> {
  const swaps = new Map<string, string>();
  for (const [url, pkg, , file] of html.matchAll(CDN_URL)) {
    const key = `${pkg}/${file}`;
    const lib = LIBS[key];
    if (!lib) throw new Error(`hyperframes stage: no bundled copy of ${url}; add "${key}" to shared/libs.ts`);
    swaps.set(url, new URL(await lib(), location.href).href);
  }
  // Checked before the swap: the bundled copies are absolute URLs on this page's own origin.
  const left = REMOTE.exec(html.replace(CDN_URL, ''));
  if (left) throw new Error(`hyperframes stage: compositions load nothing remote, found ${left[0]}`);
  let out = html;
  for (const [url, local] of swaps) out = out.replaceAll(url, local);
  return out;
}
