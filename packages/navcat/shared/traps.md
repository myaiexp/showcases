# navcat traps (navcat 0.4.1, three 0.187)

Read before building an example. Add to it when you hit a new one.

- **`createNavMeshHelper` paints area-0 polygons black** (at 0.8 opacity). `generateSoloNavMesh`,
  `generateTiledNavMesh` and the README's pipeline all turn `WALKABLE_AREA` (1) into area 0, so a
  stock navmesh draws as a dark carpet. That is why levels are light clay (`shared/levels.ts`): the
  navmesh reads as dark walkable ground, the clay round it as blocked. Custom areas (2, 3…) get
  their own hues; `WALKABLE_AREA` itself draws cyan.
- **Level materials sit back in depth** (`clay()` sets `polygonOffset`), so helpers drawn on the
  surface win the depth test. A level mesh built without `clay()` flickers under the navmesh.
- **Node ref 0 is a valid ref** (0.4.1 fixed this, #61). Test `result.success`, never the ref's
  truthiness. `INVALID_NODE_REF` is -1.
- **`DEFAULT_QUERY_FILTER` and `ANY_QUERY_FILTER` are module singletons** shared by every card.
  To change `includeFlags`/`excludeFlags` or costs, make one with `createDefaultQueryFilter()` or
  write a `QueryFilter` object (the offline test fails writes to the shared ones).
- **`crowd.addAgent` keeps the position array you pass** as `agent.position` and writes into it.
  Pass a fresh array per agent, never one you reuse.
- **`crowd.isAgentAtTarget` is false until the target is `VALID`**: right after
  `requestMoveTarget` the agent is `REQUESTING`, so a "pick a new target on arrival" loop must not
  treat false as "still walking" for a target that `FAILED`. Check `agent.targetState` too.
- **`findPath` returns the nearest reachable end when the goal is cut off**: `success` stays true.
  Read `FindNodePathResultFlags.PARTIAL_PATH` on `result.nodePathFlags` to tell.
- **Off-mesh connections need a poly within `radius` of each end**, or they stay disconnected
  (`isOffMeshConnectionConnected` is false). Put the ends a little inside each platform.
- **caxi's Chrome has no WebGL** on the VPS (context creation fails). Check cards with
  `laxi screenshot '<url>' out.png --script 'wait 8000'`, which runs chrome-headless-shell with
  SwiftShader: `/dev/cards.html?pkg=navcat&slugs=a,b` for cards, `/#/navcat/<slug>` for a full view.
- **`RaycastResult.t` is `Number.MAX_VALUE` when nothing is hit**, not 1.0 as the README's comment
  says (the type's doc and the source agree on MAX_VALUE). Clamp with `Math.min(t, 1)` before
  scaling the ray, and test a clear line with `t > 1`.
- **`findNodePath` reuses its search nodes across calls**: `result.nodePath.nodes` is built lazily
  from them, so read it (or hand it to `createSearchNodesHelper`) before the next path query.
- **A tile builder of your own copies the tiled preset's steps** (`generate-tiled-nav-mesh.ts`
  keeps `buildNavMeshTile` private): heightfield over the tile bounds padded by `borderSize`
  cells, `buildRegions(..., borderSize, ...)`, then `buildTile` with `tileX`/`tileY` and `addTile`,
  which replaces whatever tile sat at that spot.
- **Obstacles can be rasterized as solids** without triangles: `rasterizeBox(heightfield, center,
  halfEdges, NULL_AREA, walkableClimbVoxels, ctx)` caps the floor under it with an unwalkable span.
- **Straight-path crossing points carry `flags` 0**, the same value as `StraightPathPointFlags.START`
  (with `FindStraightPathOptions.AREA_CROSSINGS`/`ALL_CROSSINGS`). Tell the start by index 0 and
  the end by `flags === END`.
- **`Vec2` is not exported from `navcat`**: type `worldToTilePosition`'s output as `[number, number]`.
- **Re-adding a removed tile gives it a new sequence number**: `addTile(navMesh, removedTile)` works,
  but refs saved before `removeTile` stay invalid (`isValidNodeRef` false). Re-resolve them.
- **The 5392 no-reload dev server misses new examples** until it restarts (its glob registry is
  cached); use the normal server for a slug created since.
- **navcat/three draws Boxes and Points primitives black**: their InstancedMesh material has
  `vertexColors: true` on a geometry with no colour attribute (heightfield, BV tree, search
  nodes…), and its boxes are unlit, so heightfield columns read as one flat sheet. `stage.show`
  gives instanced boxes a lit material and turns `vertexColors` off on the rest: always show
  helpers through it.
- **`detailSampleDistance: 0` throws `RangeError: Invalid array length`** on terrain, though the
  README says 0 disables detail sampling. Keep it at one voxel (`cellSize`) or more.
- **Generated polygons wind clockwise seen from above** (negative shoelace sum in x/z); hand-made
  polygons for `polygonsToNavMeshTilePolys` must wind the same way.
- **`neis` after `polyMeshToTilePolys`**: 0 is a wall, n > 0 is neighbour polygon n - 1, and
  `0x8000 | dir` marks a portal on the tile border.
- **Erosion distances count 2 per voxel**: `erodeAndMarkWalkableAreas` thresholds compare against
  the distance field, which `erodeWalkableArea` also reads as `radiusVoxels * 2`.
- **A painted area always becomes its own polygons**: regions never span two area ids, so a door
  or a river is exactly the polygons inside the marked shape.
- **Node flags can be written after generation** (`getNodeByTileAndPoly(...).flags = 0`) and
  `createDefaultQueryFilter` filters read them at once: that is how a door closes.
- **Filled-volume rasterization clips to the heightfield's bounds**: a box above the input's top
  y is lost, so give the input headroom (a tall post) or widen the bounds.
- **`getPositionsAndIndices` refreshes each mesh's own matrix, not its parents'**: after moving a
  parent group, call `group.updateMatrixWorld(true)` first.
