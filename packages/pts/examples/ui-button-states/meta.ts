// pts example: UIButton States
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'UIButton States',
  summary:
    'Three UIButtons, a rectangle, a circle and a hexagon, are tracked by the space. A scripted pointer hovers and taps them; each button brightens on hover, flashes on click and counts its clicks through its own states.',
  section: 'UI',
  tags: ['UIButton', 'UIButton.onClick', 'UIButton.onHover', 'UI.state', 'UIShape', 'MultiTouchSpace.track'],
  docs: ['repo/docs.md', 'repo/src/UI.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
