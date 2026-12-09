// Mesh Shaders: setMeshShader switches how a mesh is lit; meshShaderNames lists the choices
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a shader; the mesh and its colour stay the same.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [230, 170, 150, 255] },
    { ...(await cortex('rh')), rgba255: [230, 170, 150, 255] },
  ]);
  nv.setRenderAzimuthElevation(70, 15);

  const names = nv.meshShaderNames(false);
  const use = (name: string): void => {
    nv.meshes.forEach((_m, i) => nv.setMeshShader(i, name));
    stage.say(`Shader: ${name}.`);
  };
  stage.select('Shader', { options: names.map((n) => ({ value: n, label: n })), onChange: use });
  use(names[0]!);

  // Cards step through the shaders; the full view leaves the choice to the select.
  if (stage.preview) {
    stage.spin(nv, 12);
    stage.every(1200, (i) => use(names[i % names.length]!));
  }
  return stage.dispose;
};

export default mount;
