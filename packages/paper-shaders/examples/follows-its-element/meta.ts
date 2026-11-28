// Paper Shaders example: the canvas follows its element's size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Follows its element's size",
  summary:
    'ShaderMount watches its element with a ResizeObserver (device-pixel sizes where the browser reports them) and resizes and re-renders the canvas on every change, so a shader can live in any responsive layout. The box has CSS resize: drag its corner; the readout shows CSS size against canvas pixels. The card resizes it for you.',
  section: 'Sizing',
  tags: ['ResizeObserver', 'canvasElement', 'devicePixelContentBoxSize', 'wavesFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/shaders/waves.ts',
    'repo/packages/shaders-react/src/shaders/waves.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
