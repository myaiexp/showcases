// A character kept on the navmesh by moveAlongSurface
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  moveAlongSurface,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, ORANGE } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const KEYS: Record<string, [number, number]> = {
  w: [0, -1],
  arrowup: [0, -1],
  s: [0, 1],
  arrowdown: [0, 1],
  a: [-1, 0],
  arrowleft: [-1, 0],
  d: [1, 0],
  arrowright: [1, 0],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Click the scene, then walk with WASD or the arrow keys. The walls stop you, the ramp lifts you onto the deck.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const body = stage.add(agentBody(0.3, 1.2, ORANGE));
  const startNode = createFindNearestPolyResult();
  findNearestPoly(startNode, navMesh, [-1, 0, 8], [1, 1, 1], DEFAULT_QUERY_FILTER);
  let position: Vec3 = [...startNode.position];
  let nodeRef = startNode.nodeRef;

  const held = new Set<string>();
  if (!stage.preview) {
    const { signal } = stage;
    window.addEventListener(
      'keydown',
      (e) => {
        const key = e.key.toLowerCase();
        if (!(key in KEYS) || (e.target as HTMLElement).tagName === 'INPUT') return;
        held.add(key);
        e.preventDefault();
      },
      { signal },
    );
    window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()), { signal });
    window.addEventListener('blur', () => held.clear(), { signal });
  }

  const speed = 4;
  stage.tick((dt, t) => {
    let vx = 0;
    let vz = 0;
    if (stage.preview) {
      // scripted steering: a slowly turning heading, so the walls and the ramp get tested
      const heading = t * 0.7 + Math.sin(t * 0.45) * 2.4;
      vx = Math.cos(heading);
      vz = Math.sin(heading);
    } else {
      for (const key of held) {
        vx += KEYS[key]![0];
        vz += KEYS[key]![1];
      }
    }
    const len = Math.hypot(vx, vz);
    if (len === 0) return;
    vx /= len;
    vz /= len;
    // The controller: ask for the step the player wants, let moveAlongSurface return where the mesh allows.
    const wanted: Vec3 = [position[0] + vx * speed * dt, position[1], position[2] + vz * speed * dt];
    const result = moveAlongSurface(navMesh, nodeRef, position, wanted, DEFAULT_QUERY_FILTER);
    if (!result.success) return;
    position = result.position;
    nodeRef = result.nodeRef;
    body.position.set(...position);
    face(body, [vx, 0, vz]);
    stage.say(`height ${position[1].toFixed(2)}, standing on node ${nodeRef}`);
  });
  body.position.set(...position);
  return stage.dispose;
};

export default mount;
