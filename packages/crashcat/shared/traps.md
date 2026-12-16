# crashcat traps (crashcat 0.0.5, mathcat 0.0.13, three 0.187)

Read before building an example. Add to it when you hit a new one, newest last.

- **The shape and constraint registries are page-wide** and registration only adds: `registerShapes`
  writes `shapeDefs[def.type]` and re-runs every def's `register()`. `shared/world.ts` calls
  `registerAll()` once at import, so every card has every built-in shape and constraint. An
  example can't show an unregistered shape colliding as empty, since another card registered it.
- **A custom shape takes a `ShapeType.USER_n` slot for the whole page.** Each custom-shape example
  uses its own slot (the offline test fails two examples on one).
- **Bodies are pooled.** Keep `body.id` and look the body up with `rigidBody.get(world, id)`; a
  removed body's object is reused for the next one created. `stage.view` follows bodies by id and
  drops the mesh once the body is gone.
- **`createShapeHelper` (crashcat/three) throws on `OFFSET_CENTER_OF_MASS` and `EMPTY` shapes.**
  `stage.view` draws an offset-centre-of-mass shape by its inner shape (its collision geometry
  stays at the body origin) and an empty shape as nothing.
- **`mathcat` has no `quat.random`**: use `randomQuat(quat.create())` from `mathcat`.
- **Adding a dependency restarts `pnpm dev`** around a fresh bundle (about a minute), and open
  pages reload when it is back; a screenshot taken during that shows nothing. Take it again.
- **caxi's Chrome has no WebGL** on the VPS. Check cards with
  `laxi screenshot '<url>' out.png --script 'wait 12000'` (chrome-headless-shell with SwiftShader):
  `/dev/cards.html?pkg=crashcat&slugs=a,b` for cards, `/#/crashcat/<slug>` for a full view.
- **`rigidBody.sleep` and `rigidBody.wake` don't exist** in 0.0.5, though the README's Sleeping
  section calls them: `src/body/sleep.ts` has them but the package doesn't export them. Bodies fall
  asleep on their own (`allowSleeping`, `worldSettings.sleeping.timeBeforeSleep`); wake them with
  `rigidBody.wakeInAABB`, an impulse, or the `wake` argument of `setTransform`, `addForce` and the rest.
- **The solver iteration settings are `worldSettings.solver.velocityIterations` and
  `positionIterations`**, not the `numVelocitySteps` / `numPositionSteps` the README's
  optimization tips name.
- **Huge mass ratios break constraint chains**: a 17 t ball hung from 8 kg beads joined by distance
  constraints fell straight through the chain (the solver iterates; it can't hold a 2000:1 ratio).
  Keep neighbouring bodies within about 10:1, or hang the heavy body on one constraint.
- **A non-uniformly scaled sphere is not an ellipsoid.** The README says `scaled.create({ shape: sphere.create({ radius: 1 }), scale: [1, 2, 1] })` "creates an ellipsoid", and the AABB and the `crashcat/three` mesh do stretch, but the body collides as the unscaled sphere (a falling one rests with its centre 1 m up, not 2). The scaled.ts TSDoc lists sphere as uniform-only. Stretch a box, a convex hull or a capsule's compound instead. `scaled-shapes` shows boxes and hulls.
- **A box's `convexRadius` does not make it roll.** The README says convex shapes are "rounded" by their radius, but a cube with `convexRadius: 0.5` (the maximum for a 1 m cube, which would be a sphere) rests, slides and stays on a ramp exactly like one with 0.02: contacts are built from its flat faces, so the radius is a GJK/EPA detail you cannot see in a scene. There is no convex-radius example for that reason.
- **`scaled` collides correctly only for boxes and convex hulls** (checked by resting a scaled body on a floor): `scale: [2, 0.5, 1]` on a box and `[2, 3, 1]` on a hull rest at the scaled half height, but a capsule scaled `[1, 2, 1]` rests at 1.0 m with AABB 2 m, and a cylinder scaled `[1, 3, 1]` rests as if unscaled. Sphere, capsule and cylinder only really support uniform scale, though the helper draws them stretched.
- **A constraint does not stop the two bodies colliding.** A static anchor box that overlaps the body it
  is hinged, slid or pinned to pushes it back out every step: a hinge motor on a wheel whose axle box
  sat inside it read 0 rad/s at any torque limit up to 200 kN*m. Give the stand `collisionGroups: 0`
  (it then pairs with nothing) or place it clear of the moving body.
- **`sixDOFConstraint.makeFixedAxis` is unreliable after create.** On a translation axis it leaves
  `NaN` positions (every body on the constraint vanishes); on a single rotation axis it silently does
  nothing, so the axis stays free (it only locks when all three rotation axes are fixed). Lock axes with
  `setTranslationLimits(c, min, max)` / `setRotationLimits(c, min, max)` (min = max = 0 locks, ±Infinity
  or ±PI frees), or pass `limitMin` / `limitMax` arrays in the settings.
- **Hinge, slider and swing-twist limits and targets are relative to the pose at creation.** Angle 0 is
  the pose the constraint was created in (limits are `[limitsMin, limitsMax]` around it), and slider
  `setTargetPosition` is measured from the starting point. Create the constraint in the rest pose.
- **README typo:** the query-filter text says `rigidBody.collisionMasks`; the field is `collisionMask`.
