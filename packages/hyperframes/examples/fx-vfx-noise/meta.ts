// hyperframes example: VFX chain: fractal noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'VFX chain: fractal noise',
  summary:
    'A fractal-noise kernel from data-vfx-chain is painted by WebGL2 over a colour gradient and multiplied into it, so clouds drift across the title. Static parameters sit in the chain JSON and the animated evolution is the --vfx-n1-evolution custom property that GSAP tweens, repainting the same pixels for the same time on every seek.',
  section: 'Effects',
  tags: ['data-vfx-chain', 'fractal-noise', '--vfx-n1-evolution', 'WebGL2', 'mix-blend-mode'],
  docs: [
    'repo/docs/guides/vfx-chain.mdx',
    'repo/docs/guides/html-in-canvas.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
