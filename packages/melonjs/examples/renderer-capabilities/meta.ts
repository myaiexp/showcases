// melonjs example: Detecting the Backend and Its Capabilities
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Detecting the Backend and Its Capabilities',
  summary:
    'video.AUTO tries WebGPU, then WebGL 2, then Canvas; the renderer then tells you which it got. Read capability flags (shaderLanguage, supportsDepthBuffer, supportsShaderTileLayers, supportsRetainedMesh, supportsInstancing, supportsHDR) rather than comparing the type string.',
  section: 'Renderer backends',
  tags: ['video.AUTO', 'renderer.type', 'shaderLanguage', 'supportsDepthBuffer', 'supportsShaderTileLayers', 'supportsRetainedMesh', 'supportsInstancing', 'supportsHDR', 'isContextValid'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderer-backends/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
