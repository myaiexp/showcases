// requestMoveVelocity: agents steered by velocity, not targets
import { DEFAULT_QUERY_FILTER, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'By default the agents circle the plaza. Move the pointer with "follow pointer" on to steer them like a joystick.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const people = crowd.create(0.4);
  const ids: string[] = [];
  const bodies: ReturnType<typeof agentBody>[] = [];
  const N = 8;
  for (let i = 0; i < N; i++) {
    const angle = (i / N) * Math.PI * 2;
    ids.push(
      crowd.addAgent(people, navMesh, [Math.cos(angle) * 8, 0, Math.sin(angle) * 8], {
        radius: 0.35,
        height: 1.3,
        maxAcceleration: 10,
        maxSpeed: 3,
        collisionQueryRange: 2.5,
        separationWeight: 1.5,
        updateFlags: crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE | crowd.CrowdUpdateFlags.SEPARATION,
        queryFilter: DEFAULT_QUERY_FILTER,
      }),
    );
    bodies.push(stage.add(agentBody(0.35, 1.3, PALETTE[i]!)));
  }

  let follow = false;
  const pointer: Vec3 = [0, 0, 0];
  let speed = 2.6;
  stage.tick((dt, t) => {
    ids.forEach((id, i) => {
      const agent = people.agents[id]!;
      let vx: number;
      let vz: number;
      if (follow) {
        vx = pointer[0] - agent.position[0];
        vz = pointer[2] - agent.position[2];
        const len = Math.hypot(vx, vz) || 1;
        vx = (vx / len) * speed;
        vz = (vz / len) * speed;
      } else {
        // a tangent to the circle round the centre, plus a pull inward when drifting out
        const x = agent.position[0];
        const z = agent.position[2];
        const r = Math.hypot(x, z) || 1;
        const pull = (8 - r) * 0.6;
        vx = (-z / r) * speed + (x / r) * pull;
        vz = (x / r) * speed + (z / r) * pull;
      }
      // The call this example is about: the velocity is a target state of its own.
      crowd.requestMoveVelocity(people, id, [vx, 0, vz]);
    });
    crowd.update(people, navMesh, dt);
    ids.forEach((id, i) => {
      const agent = people.agents[id]!;
      bodies[i]!.position.set(...agent.position);
      face(bodies[i]!, agent.velocity);
    });
    if (t < 0.1) stage.say('crowd.requestMoveVelocity every frame');
  });
  if (!stage.preview) {
    stage.toggle('follow pointer', { checked: false, onChange: (v) => (follow = v) });
    stage.slider('speed', { min: 0.5, max: 3, step: 0.1, value: speed, onInput: (v) => (speed = v) });
    stage.hover(level.meshes, (p) => {
      pointer[0] = p[0];
      pointer[2] = p[2];
    });
  }
  return stage.dispose;
};

export default mount;
