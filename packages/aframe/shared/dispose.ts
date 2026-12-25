// Frees the geometries and materials of a three.js object an example made itself
import type { Material, Mesh, Object3D } from 'three';

/**
 * setObject3D and removeObject3D only detach the old object (a-entity.js); its buffers stay on the GPU
 * until dispose(). Call this on what they are about to replace or remove: `el.getObject3D(name)`, which is
 * undefined the first time. Textures are left alone, since other materials may use them. Not for the mesh
 * of the geometry and material components: they free their own, and entities share the geometry.
 *
 * Materials wait two frames, so that a replacement has drawn: three.js deletes a shader program with the
 * last material that uses it, and compiling it again for a like material stalls the scene.
 */
export function disposeObject3D(object: Object3D | undefined): void {
  const materials: Material[] = [];
  object?.traverse((child) => {
    const { geometry, material } = child as Partial<Mesh>;
    geometry?.dispose();
    if (material) materials.push(...[material].flat());
  });
  if (materials.length === 0) return;
  requestAnimationFrame(() => requestAnimationFrame(() => materials.forEach((material) => material.dispose())));
}
