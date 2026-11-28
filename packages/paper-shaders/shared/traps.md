# Paper Shaders traps (0.0.82)

What surprised us while building the gallery. Read before writing an example; add to it.

## The vanilla API

- The docs site documents the React components. The vanilla package has no components: each
  shader is a GLSL string (`meshGradientFragmentShader`) plus its uniform types, and you mount it
  with `new ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame,
  minPixelRatio, maxPixelCount, mipmaps)`. The React wrapper of each shader
  (`docs/repo/packages/shaders-react/src/shaders/<name>.tsx`) is the reference for how its props
  become uniforms: colours through `getShaderColorFromString`, enums through the exported
  `…Shapes`/`…Types` maps, booleans as booleans.
- Presets live only in the React package (`meshGradientPresets`, …), which is not installed.
  Examples copy the preset values they show into main.ts.
- **Every uniform the shader declares must be passed**, sizing included. A missing uniform is 0
  in GLSL (a missing `u_scale` draws nothing; a missing `u_colorsCount` one flat colour).
  `stage.own()` throws in dev naming the missing ones. `shared/sizing.ts` gives the nine sizing
  uniforms: `objectSizing()` for wrappers that spread `defaultObjectSizing`, `patternSizing()`
  for `defaultPatternSizing` (check which one the wrapper's default preset spreads).
- The uniform interfaces have no index signature, so `const u: MeshGradientUniforms = {…}` is not
  assignable to ShaderMount's `ShaderMountUniforms`. Write `const u = {…} satisfies
  MeshGradientUniforms`, as the wrappers do.
- `setUniforms()` takes a partial set and renders at once when the loop is stopped (speed 0);
  `setSpeed(0)` stops the requestAnimationFrame loop entirely, so static shaders cost nothing.
- Negative `speed` plays backwards. `frame` is milliseconds of shader time; `setFrame()` jumps.
- The loop also pauses when the tab is hidden or the parent is out of the viewport
  (IntersectionObserver), whatever `speed` says.

## Canvas and layout

- ShaderMount prepends its canvas into the parent and injects one page-wide
  `<style data-paper-shader>` (an `@layer`, zero specificity) that makes the parent
  `position: relative; isolation: isolate` and the canvas `position: absolute; inset: 0;
  z-index: -1`. So the parent's other children draw over the shader, and `border-radius` on the
  parent rounds the canvas. The style stays in `<head>` after dispose; it is harmless.
- `dispose()` loses the WebGL context (`WEBGL_lose_context`) and removes the canvas, so cards
  never run out of contexts as long as every mount goes through `stage.own()`.
- The canvas is sized from the parent's ResizeObserver box times `max(devicePixelRatio,
  minPixelRatio)`, capped at `maxPixelCount`. Cards pass `stage.minPixelRatio` (1) and
  `stage.maxPixelCount` (one card) so SwiftShader keeps up; full views use the docs' defaults.

## Images

- An image uniform must be a fully loaded `<img>`: ShaderMount throws "must be fully loaded"
  otherwise. `shared/images.ts` paints every picture in code and resolves decoded images. Never
  load a URL: `test/paper-shaders-offline.test.ts` fails any.
- For an image uniform `u_image`, ShaderMount also sets `u_imageAspectRatio` itself. The shared
  vertex shader declares `u_imageAspectRatio` for *every* shader, so `stage.own()` exempts
  `…AspectRatio` names from its missing-uniform check; don't pass them.
- An image shader used without a picture (paper texture or water as a plain texture) still needs a
  loaded `u_image`: the React mount swaps an empty string for `emptyPixel`, so pass
  `await loadImage(emptyPixel)` and set `u_isImage: false` where the shader has it.
- Image shaders the React wrapper mounts with `mipmaps={['u_image']}` need the same 9th argument
  (`['u_image']`), or minified images alias.
- Liquid metal, gem smoke and heatmap first turn a logo into a distance-like map with
  `toProcessedLiquidMetal(url)` / `toProcessedGemSmoke(url)` / `toProcessedHeatmap(url)`, which
  resolve a PNG blob; load `URL.createObjectURL(blob)` with `loadImage()` and revoke it on dispose.
  The logo needs a transparent background (`loadLogo()` / `logoUrl()`). `toProcessedHeatmap` reads
  luma over a white fill, so a white logo comes out solid black: paint it black first
  (`processedLogo()` in `shared/noise.ts` does).

## Colours

- `getShaderColorFromString` takes `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, comma-separated
  `rgb()/rgba()/hsl()/hsla()` and 3- or 4-number arrays. Space-separated CSS (`rgb(0 160 255)`)
  and named colours (`tomato`) return the fallback grey `[0.5, 0.5, 0.5, 1]` (named ones also log
  an error). Colour lists are fixed-size GLSL arrays: stay within the shader's `…Meta.maxColorCount`.

## Presets and checking

- Wrapper presets change sizing too (`fit`, scale, rotation, offsets, object vs pattern sizing), so
  switching presets must re-send all nine sizing uniforms, not only the shader's own.
- `getShaderNoiseTexture()` returns a new `<img>` on every call. Load it once, pass it at
  construction, and leave `u_noiseTexture` out of later `setUniforms()` calls (each new image is
  re-uploaded).
- Chrome keeps about 16 live WebGL contexts per page and silently loses the oldest. A
  `/dev/cards.html` batch with more panes than that shows early cards black while they still read
  OK; check in batches of about 12 panes. The gallery itself runs at most 6 cards at once.
