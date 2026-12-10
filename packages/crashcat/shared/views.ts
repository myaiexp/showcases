// Three.js meshes that follow crashcat bodies by id, built by crashcat/three
import * as THREE from 'three';
import { type RigidBody, rigidBody, type Shape, ShapeType, type World } from 'crashcat';
import { createShapeHelper } from 'crashcat/three';

export interface ViewOptions {
  /** Surface colour (default a palette colour picked from the body id). */
  color?: THREE.ColorRepresentation;
  /** Draws the shape as a wireframe (sensors, trigger zones). */
  wireframe?: boolean;
  /** 0–1; below 1 the mesh is see-through. */
  opacity?: number;
  /** Casts and receives shadows in the full view (default true). */
  shadow?: boolean;
}

export interface View {
  /** The mesh group: recolour it through `material`. */
  object: THREE.Object3D;
  material: THREE.MeshStandardMaterial;
  world: World;
  /** The body's id. Bodies are pooled, so a view never keeps the body object itself. */
  id: number;
}

const PALETTE = [0xff6b6b, 0xffb347, 0xffe066, 0x7bd88f, 0x4dd0e1, 0x6c8cff, 0xb48cff, 0xff8ad8];

/**
 * crashcat/three's createShapeHelper throws on OFFSET_CENTER_OF_MASS and EMPTY shapes: an
 * offset-centre-of-mass shape keeps its collision geometry at the body origin, so its inner shape
 * draws it, and an empty shape draws nothing.
 */
function drawable(shape: Shape): Shape | null {
  if (shape.type === ShapeType.OFFSET_CENTER_OF_MASS) return drawable(shape.shape);
  if (shape.type === ShapeType.EMPTY) return null;
  return shape;
}

/** Builds the mesh for `body`'s shape. The material is shared by every part of a compound. */
export function buildView(world: World, body: RigidBody, o: ViewOptions, preview: boolean): View {
  const material = new THREE.MeshStandardMaterial({
    color: o.color ?? PALETTE[body.id % PALETTE.length],
    roughness: 0.55,
    metalness: 0.05,
    wireframe: o.wireframe ?? false,
    transparent: (o.opacity ?? 1) < 1,
    opacity: o.opacity ?? 1,
    flatShading: body.shape.type === ShapeType.CONVEX_HULL || body.shape.type === ShapeType.TRIANGLE_MESH,
    side: body.shape.type === ShapeType.TRIANGLE_MESH || body.shape.type === ShapeType.PLANE ? THREE.DoubleSide : THREE.FrontSide,
  });
  const group = new THREE.Group();
  const inner = drawable(body.shape);
  if (inner) {
    const helper = createShapeHelper(inner, { material });
    group.add(helper.object);
    group.userData.disposeHelper = helper.dispose;
  }
  const shadow = !preview && (o.shadow ?? true) && !o.wireframe && (o.opacity ?? 1) === 1;
  group.traverse((m) => {
    m.castShadow = shadow;
    m.receiveShadow = shadow;
  });
  syncView({ object: group, material, world, id: body.id });
  return { object: group, material, world, id: body.id };
}

/** Moves the mesh to its body. Returns false once the body has been removed. */
export function syncView(view: View): boolean {
  const body = rigidBody.get(view.world, view.id);
  if (!body) return false;
  view.object.position.set(body.position[0], body.position[1], body.position[2]);
  view.object.quaternion.set(body.quaternion[0], body.quaternion[1], body.quaternion[2], body.quaternion[3]);
  return true;
}

/** Frees a view's geometry and its material. */
export function freeView(view: View): void {
  view.object.removeFromParent();
  (view.object.userData.disposeHelper as (() => void) | undefined)?.();
  view.material.dispose();
}
