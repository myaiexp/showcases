// A Mesh From Vertices: build vertex and triangle arrays in code, wrap them in NVMesh and addMesh
import { Niivue, NVMesh, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the tube radius or the number of segments: each change builds a new mesh.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // A torus: big ring of radius 40 mm, tube radius r, as a grid of `n` by `m` vertices.
  const torus = (n: number, m: number, r: number): NVMesh => {
    const pts = new Float32Array(n * m * 3);
    const tris = new Uint32Array(n * m * 6);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const [u, v] = [(i / n) * Math.PI * 2, (j / m) * Math.PI * 2];
        pts.set([(40 + r * Math.cos(v)) * Math.cos(u), (40 + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)], (i * m + j) * 3);
        // Two counter-clockwise triangles per grid cell.
        const [a, b, c, d] = [i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + ((j + 1) % m), i * m + ((j + 1) % m)];
        tris.set([a, b, c, a, c, d], (i * m + j) * 6);
      }
    return new NVMesh(pts, tris, 'torus', new Uint8Array([255, 170, 60, 255]), 1, true, nv.gl);
  };

  let current = torus(48, 24, 14);
  nv.addMesh(current);
  const rebuild = (n: number, r: number): void => {
    nv.removeMesh(current);
    current = torus(n, Math.max(8, Math.round(n / 2)), r);
    nv.addMesh(current);
  };
  let segments = 48;
  let radius = 14;
  stage.slider('Segments', { min: 8, max: 96, step: 4, value: segments, onInput: (v) => rebuild((segments = v), radius) });
  stage.slider('Tube radius', { min: 4, max: 30, step: 1, value: radius, onInput: (v) => rebuild(segments, (radius = v)) });

  nv.setRenderAzimuthElevation(30, 25);
  stage.spin(nv, 30);

  stage.say('A torus built from a few hundred vertices and triangles, added to the scene with addMesh.');
  return stage.dispose;
};

export default mount;
