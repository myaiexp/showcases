// Custom Mesh Shader: setCustomMeshShader adds a GLSL fragment shader to the mesh shader list
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

// A fragment shader for meshes: it is handed the vertex colour (vClr), the normal (vN) and opacity.
const bands = `#version 300 es
precision highp int;
precision highp float;
uniform float opacity;
in vec4 vClr;
in vec3 vN;
out vec4 color;
void main() {
  vec3 n = normalize(vN);
  float light = max(dot(n, normalize(vec3(0.0, 10.0, -5.0))), 0.0);
  // Quantise the light into five bands and tint each one.
  float band = floor(light * 5.0) / 5.0;
  vec3 tint = mix(vec3(0.1, 0.2, 0.6), vec3(1.0, 0.8, 0.3), band);
  color = vec4(tint * vClr.rgb + 0.15 * n.z, opacity);
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate: the bands follow the light.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [255, 255, 255, 255] },
    { ...(await cortex('rh')), rgba255: [255, 255, 255, 255] },
  ]);
  nv.setRenderAzimuthElevation(70, 15);

  // Returns the new shader's index; setMeshShader then applies it to each mesh.
  const index = nv.setCustomMeshShader(bands, 'Bands');
  nv.meshes.forEach((_m, i) => nv.setMeshShader(i, index));
  stage.spin(nv, 18);

  stage.say(`Custom shader "Bands" (shader ${index} of ${nv.meshShaderNames(false).length}) quantises the lighting.`);
  return stage.dispose;
};

export default mount;
