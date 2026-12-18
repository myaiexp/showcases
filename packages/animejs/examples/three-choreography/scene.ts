// Scene: renderer with a chosen tone, one InstancedMesh, fog, lights and a rim-light shader hook
import { getInstances } from 'animejs/adapters/three';
import * as THREE from 'three';
import { createStage } from '../../shared/three-stage.ts';
import { FORMATIONS } from './formations.ts';

export type Instance = NonNullable<ReturnType<typeof getInstances>[number]>;

/** The rim colour is a shader uniform the adapter reaches by name: animate(material, { uRimColor }). */
export interface RimUniforms {
  uRimColor: { value: THREE.Color };
  uRimPower: { value: number };
}

export function buildScene(el: HTMLElement, preview: boolean, count: number, onFrame: () => void) {
  const look = FORMATIONS[0]!.look;
  // ACES tone mapping gives the highlights a filmic roll-off instead of clipping
  const renderer = new THREE.WebGLRenderer({ antialias: !preview });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const stage = createStage(el, { preview, fov: 46, renderer, onFrame });
  stage.wrap.style.height = '100%'; // the stage fills the example, whatever height it is given
  stage.wrap.style.touchAction = 'pan-y'; // vertical swipes still scroll the page; horizontal ones orbit

  const { scene } = stage;
  scene.background = new THREE.Color(look.bg);
  scene.fog = new THREE.Fog(look.bg, ...look.fog);

  const mesh = new THREE.InstancedMesh(
    stage.own(new THREE.BoxGeometry(1, 1, 1)),
    stage.own(new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.2, emissive: look.glow })),
    count,
  );
  mesh.frustumCulled = false; // the instances move far from the geometry's own bounds
  stage.own(mesh);
  scene.add(mesh);

  // The rim light: brighten texels whose normal turns away from the eye, tinted by one animatable uniform.
  const material = mesh.material as THREE.MeshStandardMaterial & { uniforms: RimUniforms };
  material.uniforms = { uRimColor: { value: new THREE.Color(look.rim) }, uRimPower: { value: 2.6 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, material.uniforms);
    shader.fragmentShader =
      'uniform vec3 uRimColor;\nuniform float uRimPower;\n' +
      shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        float rim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), uRimPower);
        gl_FragColor.rgb += uRimColor * rim * 0.85;`,
      );
  };

  const sky = new THREE.HemisphereLight(look.sky, look.bg, 1.3);
  const key = new THREE.DirectionalLight(look.key, 2.4);
  key.position.set(5, 9, 6);
  scene.add(sky, key);

  const instances = getInstances(mesh) as Instance[];
  return { stage, mesh, material, fog: scene.fog, sky, key, instances };
}
