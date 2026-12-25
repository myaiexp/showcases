# Dependency advisories

`pnpm check:advisories` compares every locked dependency with published advisories and
fails on a high or critical one that nobody has triaged. That includes the dev
dependencies: Vite builds the published site and `pnpm dev` runs it as a server. The
`advisories` workflow runs the check every Monday, apart from the deploy.

## When it fails

1. Find which package brings the dependency in (the `Paths` row), and whether the
   vulnerable code reaches the browser with input the gallery does not write itself. For
   a build or test tool, ask instead whether it can change the built site, or be reached
   through the dev server (localhost only by default) or a CI run.
2. If a fixed version is in range, take it. `pnpm update` moves unrelated packages too,
   so check the lockfile diff.
3. If it can't be fixed and can't be exploited here, add its GHSA id to
   `pnpm.auditConfig.ignoreGhsas` in `package.json` and a row below. An id is ignored for
   every path, so remove it when the row stops being true.

## Ignored

Triaged 2026-12-23. The site has no accounts, no server and no visitor-supplied content
shown to other visitors.

| Advisory | Package, brought in by | Why it can't be exploited here |
| --- | --- | --- |
| GHSA-jrc7-96c5-q579 | maplibre-gl 3.6.2, `@antv/l7-maps` | XSS through a map's attribution HTML. The L7 gallery uses L7's own `Map`, never its `MapLibre` one. The MapLibre gallery has a fixed version. |
| GHSA-xvch-5gv4-984h | minimist 1.2.0, `@visactor/vchart` (geojson-flatten) | Only geojson-flatten's command-line script loads it. |
| GHSA-hrxw-jjj6-2g2j | dompurify 3.4.17, `monaco-editor` (exact pin) | Needs `SAFE_FOR_TEMPLATES`, which Monaco never turns on. Every other user has a fixed version. |
| GHSA-r5fr-rjxr-66jc | lodash 4.17.21, `@visactor/vtable` | In `_.template`; vtable imports only `lodash/get`. |
| GHSA-5478-66c3-rhxr | @chenglou/pretext 0.0.4, `charmingjs` | Slow on hostile text. The gallery lays out its own text. |
| GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | domutils, `linkedom` (`@antv/infographic`, `@hyperframes/sdk`) | Slow on hostile HTML. The galleries parse their own HTML. |
| GHSA-w3rx-r6r6-pgpr | image-size 0.7.4, `@loaders.gl/textures` (texture-compressor) | A Node command-line tool that the browser code never loads. |
| GHSA-wp8c-jm64-5g84 | parse5, `blockly` (jsdom) and `@hyperframes/core` (studio-server) | No page loads it. Blockly swaps jsdom out in browsers. HyperFrames examples do load parts of `@hyperframes/core`, directly or through the SDK, but not its studio server, the only part that uses parse5. `test/advisory-reasons.test.ts` builds them and fails if parse5 gets in. |
