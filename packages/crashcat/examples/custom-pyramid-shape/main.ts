// A custom convex shape: define it with defineShape on ShapeType.USER_1
// register it, then use it in bodies
import * as THREE from 'three';
import {
  box,
  castConvexVsConvex,
  castRayVsConvex,
  collideConvexVsConvex,
  collidePointVsConvex,
  convexHull,
  type ConvexHullShape,
  defineShape,
  MotionType,
  registerShapes,
  rigidBody,
  type Shape,
  ShapeCategory,
  type ShapeBase,
  type ShapeDef,
  shapeDefs,
  ShapeType,
  setCastShapeFn,
  setCollideShapeFn,
  setHullSupport,
  sphere,
  updateWorld,
} from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

// 1. The shape's data: the base fields every shape has, plus what this shape needs.
type PyramidShape = ShapeBase & { type: ShapeType.USER_1; hull: ConvexHullShape; halfBase: number; height: number };

function createPyramid(halfBase: number, height: number): PyramidShape {
  // The pyramid delegates its geometry to a convex hull of its five corners (base at -height/2, apex at +height/2).
  const h = height / 2;
  const hull = convexHull.create({
    positions: [-halfBase, -h, -halfBase, halfBase, -h, -halfBase, halfBase, -h, halfBase, -halfBase, -h, halfBase, 0, h, 0],
  });
  return { type: ShapeType.USER_1, aabb: hull.aabb, centerOfMass: hull.centerOfMass, volume: hull.volume, hull, halfBase, height };
}

// 2. The definition: what to do for mass, normals, queries, support and collision pairs.
const hullDef = () => shapeDefs[ShapeType.CONVEX_HULL];
const pyramidDef = defineShape<PyramidShape>({
  type: ShapeType.USER_1,
  category: ShapeCategory.CONVEX,
  computeMassProperties: (out, shape) => hullDef().computeMassProperties(out, shape.hull),
  getSurfaceNormal: (out, shape, subShapeId) => hullDef().getSurfaceNormal(out, shape.hull, subShapeId),
  getSupportingFace: (out, direction, shape, subShapeId) => hullDef().getSupportingFace(out, direction, shape.hull, subShapeId),
  getInnerRadius: (shape) => hullDef().getInnerRadius(shape.hull),
  // The shared convex implementations are typed for the built-in Shape union, hence the casts.
  castRay: castRayVsConvex as unknown as ShapeDef<PyramidShape>['castRay'],
  collidePoint: collidePointVsConvex as unknown as ShapeDef<PyramidShape>['collidePoint'],
  // The support function is what GJK and EPA use for every convex collision.
  setSupport: (out, shape, mode, scale) => setHullSupport(out, shape.hull, mode, scale),
  register: () => {
    // Pair the new shape with every convex shape, both ways, for collision and for casts.
    for (const other of Object.values(shapeDefs)) {
      if (other.category !== ShapeCategory.CONVEX) continue;
      setCollideShapeFn(ShapeType.USER_1, other.type, collideConvexVsConvex);
      setCollideShapeFn(other.type, ShapeType.USER_1, collideConvexVsConvex);
      setCastShapeFn(ShapeType.USER_1, other.type, castConvexVsConvex);
      setCastShapeFn(other.type, ShapeType.USER_1, castConvexVsConvex);
    }
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6, 10], target: [0, 1.2, 0], spin: 0.1 });
  const { world, MOVING, STATIC } = quickWorld();
  // 3. Register it (this adds it to the page-wide shape registry and re-runs every register()).
  registerShapes([pyramidDef]);

  stage.view(
    world,
    rigidBody.create(world, { shape: box.create({ halfExtents: [6, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] }),
    { color: 0xb9bec9 },
  );

  // createShapeHelper does not know the new type, so the pyramid's mesh is a cone with four sides.
  const pyramid = createPyramid(0.6, 1.1);
  const pyramidGeometry = new THREE.ConeGeometry(0.6 * Math.SQRT2, 1.1, 4);
  pyramidGeometry.rotateY(Math.PI / 4);
  const meshes = new Map<number, THREE.Mesh>();
  const colours = [0xff6b6b, 0xffb347, 0xffe066, 0x7bd88f, 0x4dd0e1, 0xb48cff];

  const ball = sphere.create({ radius: 0.45 });
  const crate = box.create({ halfExtents: [0.4, 0.4, 0.4] });
  const live: number[] = [];
  let n = 0;
  stage.every(stage.preview ? 450 : 350, () => {
    if (live.length >= 16) {
      const old = rigidBody.get(world, live.shift()!);
      if (old) rigidBody.remove(world, old);
    }
    const kind = n++ % 3;
    const body = rigidBody.create(world, {
      shape: kind === 0 ? (pyramid as unknown as Shape) : kind === 1 ? ball : crate,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 4, 5, (Math.random() - 0.5) * 3],
      quaternion: randomQuat(quat.create()),
      restitution: 0.2,
      friction: 0.5,
    });
    live.push(body.id);
    if (kind === 0) {
      const mesh = stage.add(new THREE.Mesh(pyramidGeometry, new THREE.MeshStandardMaterial({ color: colours[n % colours.length], flatShading: true })));
      meshes.set(body.id, mesh);
    } else stage.view(world, body);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const [id, mesh] of meshes) {
      const body = rigidBody.get(world, id);
      if (!body || !live.includes(id)) {
        stage.drop(mesh);
        meshes.delete(id);
        continue;
      }
      mesh.position.set(body.position[0], body.position[1], body.position[2]);
      mesh.quaternion.set(body.quaternion[0], body.quaternion[1], body.quaternion[2], body.quaternion[3]);
    }
  });
  stage.say('ShapeType.USER_1: a pyramid defined with defineShape');
  return stage.dispose;
};

export default mount;
