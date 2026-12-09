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
