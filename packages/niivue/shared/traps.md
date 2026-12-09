# NiiVue traps (@niivue/niivue 0.69.0)

Read before building an example; add every new trap you hit.

## Purity

- The docs pages embed live demos (`<ClipDemo />`, `<MeshDemo />` …) from
  `packages/docs/src/components/*Demo.jsx`. Those components are the docs site's demo
  gallery: they are not vendored and stay off limits. Build from the page prose, its
  snippets and the library source in `docs/repo/packages/niivue/src` (the API reference is
  TypeDoc over it).
- Source JSDoc ends many methods with `@see https://niivue.com/demos/features/….html | live demo usage`.
  Those links are the demo gallery too: never open them.

## Stage and cleanup

- `nv.cleanup()` removes listeners and observers but keeps the WebGL context. `stage.own(nv)`
  calls it and then loses the context; every `new Niivue(...)` goes through `stage.own`.
- `attachToCanvas` makes the canvas fill its parent (`isResizeCanvas`) and paints the parent
  black. The stage gives each canvas its own box; `stage.canvases(n)` makes n of them.
- NiiVue draws on demand: there is no render loop to stop. Card motion uses `stage.spin(nv)`
  or `stage.every`, never `requestAnimationFrame`.
- Software WebGL (the VPS's SwiftShader) renders a full MNI152 volume render in a few hundred
  ms: animate cards at most ten steps a second.

## Data

- `NiiDataType` is a type-only export; at run time use the codes in `shared/data.ts` `DT`.
- NiiVue's own NIfTI writer (`NVImage.createNiftiArray`) has no RGB24: write vectors (V1) as
  three float32 frames.
- A blob: url has no extension, so every generated file carries a `name` (`tstat.nii`,
  `lh.mz3`, `tracts.tck`); spread the FileRef into the load options: `{ ...tstat, colormap }`.
- Generated files are made once per page (`once` in `shared/data.ts`); their urls are shared,
  so never revoke them in an example.

## Meshes

- `loadMeshes` and `loadConnectome` both empty `nv.meshes` before loading. To show a connectome
  with a cortex, call `loadConnectome` first and add the surfaces after with `addMeshesFromUrl`.
- `setMeshProperty(index, key, value)` takes the mesh's index in `nv.meshes`, not its id.
- A mesh layer in load options is typed as the full `NVMeshLayer`: give `cal_minNeg`,
  `cal_maxNeg`, `frame4D`, `nFrame4D` and `values: []` too (loading fills the values in).
- `shared/meshes.ts` cortex surfaces are extracted from MNI152 with surface nets, so they line
  up with the volume; the first one on a page costs about a second.

## Clip planes

- A clip plane paints `clipPlaneColor` over every ray it empties: the default translucent purple
  draws a big square. Pass `clipPlaneColor: [0, 0, 0, 0]` for none, or a negative alpha to tint
  only the cut face of the volume.

## Checking cards

- caxi's Chrome is killed at 1.2 GB and a NiiVue card holds its volume and textures in software
  WebGL memory: open `/dev/cards.html?pkg=niivue` with `&keep=2` and a handful of slugs.

## Drawing

- `drawPenLine` and the shape masks loop until coordinates match (`!==`), so pass integer voxels:
  `Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round)` (a `vec3` has no `.map`).
- `setDrawColormap` is typed `(name: string)` but takes the `{R, G, B, labels}` object the docs show:
  cast it.
- `getDescriptives` takes an options object (`{ layer, drawingIsMask, roiIsMask, startVox, endVox }`),
  not the `(0, [], true)` in drawing.mdx; with `roiIsMask` one of the box's dimensions must be constant.
- `drawFloodFill` with growSelectedCluster `0` fills by drawing colour; use ±Infinity with raw-voxel
  min/max for an intensity fill. A 3D fill over a big region hangs the page (`queue.shift()`): use 2D.
- `getDescriptives`, `drawFloodFill` and `interpolateMaskSlices` scan all 11M MNI152 voxels: card timers
  tick every 1.5 s or slower, and `interpolateMaskSlices` gets `useIntensityGuided: false,
  applySmoothingToSlices: false` in cards. `drawGrowCut` in a card kills the page: full view only.

## Interaction and sync

- `setDragMode` sets only the right and middle buttons; the left button is `dragModePrimary`
  (`setMouseEventConfig({ leftButton: { primary } })`).
- `broadcastTo` only sends while the sending canvas has focus: in cards call `canvas.focus()` first.
- Synthetic `MouseEvent`s dispatched on the canvas drive the measurement and angle tools in cards.
- `moveCrosshairInVox` is relative; to jump, set `nv.scene.crosshairPos = nv.vox2frac([...])` and
  `drawScene()`.
- `locationChange` detail is typed `unknown`; it carries `string` and `values[]`.

## Images and documents

- `cloneVolume` leaves `dims` unset, so `createConnectedLabelImage` labels nothing: load a real NIfTI.
- `NVMeshLayerDefaults` has `opacity: 0`: spread it first, then set the opacity.
- `addLabel` with an anchor is corner text and a line width above 0 throws; without an anchor it goes
  in the legend with leader lines to its points (`number[][]`).

## Speed and page-wide state

- `setColormap`, `setGamma`, `setOpacity`, `updateGLVolume`, `setVolumeRenderIllumination` and the
  affine calls re-upload the whole volume: seconds per call on the 1 mm MNI152 in software WebGL.
  Cards that change them on a timer load `mniLowRes()` (`shared/lowres.ts`, 2 mm) and step every
  1.5 s or slower. Multiplanar cards pass `multiplanarShowRender: SHOW_RENDER.NEVER` unless the
  render tile is the subject.
- `nv.addColormap` writes a page-wide table: prefix names `nvg-…`. `nv.setGamma` writes the
  page-wide `cmapper.gamma`: put it back to 1 in `stage.onDispose`.
- Constructor options missing from `DEFAULT_OPTIONS` are dropped silently (`boundsBorderThickness`
  is in the docs but not in 0.69.0).
- `bounds` work only in multiplanar view; single-slice views ignore them. After a second instance
  loads on a shared canvas, call `drawScene()` on both.
- `moveVolumeToTop` makes a volume the last (top) layer; `moveVolumeToBottom` makes it the background.
- The `dtiMaps()` V1 file has no vector intent code: call `volumes[1].loadImgV1()` before
  `setModulationImage`.
- `getValue` uses native voxels; `getVolumeData` and `frac2vox` use RAS voxels.
- `ColorMap` and `COLORMAP_TYPE` are not exported: use `Parameters<Niivue['addColormap']>[1]` and 0/1/2.
- Checking cards: when caxi's Chrome comes up with `--use-gl=disabled` (no WebGL at all), use
  `laxi screenshot '<cards url>' out.png --script 'wait 60000 ; eval JSON.stringify(window.__cards.results)'`,
  whose chrome-headless-shell keeps WebGL2 and starts fresh each call.

## Built site

- NiiVue takes the format from the end of the url (`.nii.gz`), but the build hashes assets to
  `mni152.nii-<hash>.gz`. `MNI152` appends `#mni152.nii.gz`, which fetch ignores. Any new served
  asset needs the same, or a `name`. The dev server keeps the plain name, so only the built site
  shows this.
