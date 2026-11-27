// raylib example: Procedural city
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Procedural city',
  summary: 'A night city generated entirely in code: box meshes built by hand with UVs that follow world size, window textures painted with Image drawing calls, a haze shader, lamp glows and traffic lights, flown through by a self-steering camera you can take over.',
  section: 'Models',
  tags: ['UploadMesh', 'LoadModelFromMesh', 'GenImageColor', 'ImageDrawRectangle', 'SetTextureWrap', 'DrawBillboard', 'UpdateCameraPro'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rcamera.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
