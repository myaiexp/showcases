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
