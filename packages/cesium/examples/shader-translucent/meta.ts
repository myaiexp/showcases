// cesium example: A translucent ghost
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A translucent ghost',
  summary:
    'CustomShaderTranslucencyMode.TRANSLUCENT lets a fragment shader set material.alpha: eye-space normalEC and positionEC give a rim that is opaque at the edges and ghostly face-on, with a scan line along positionMC.',
  section: 'Custom shaders',
  tags: ['CustomShader', 'CustomShaderTranslucencyMode.TRANSLUCENT', 'normalEC', 'positionEC', 'material.alpha'],
  docs: [
    'repo/Documentation/CustomShaderGuide/README.md',
    'repo/packages/engine/Source/Scene/Model/Model.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
