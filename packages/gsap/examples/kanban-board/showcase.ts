// gsap showcase: Kanban Board
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Kanban Board',
  summary:
    'A sprint board you can really use. Drag a card and it leans into the throw while a marker finds its slot; on the drop every card that shifted Flips into place, and a card landing in Done draws its checkmark and pops a pooled burst of confetti. Add, delete, filter by tag and collapse columns, all as Flips.',
  tags: ['Draggable', 'Flip', 'quickTo', 'InertiaPlugin', 'DrawSVG', 'Physics2D', 'hitTest', 'context'],
  docs: [
    'pages/gsap-com/docs/v3/Plugins/Draggable.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable/static-hitTest-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-getState-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-from-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-killFlipsOf-.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-quickTo-.md',
    'pages/gsap-com/docs/v3/Plugins/InertiaPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/InertiaPlugin/static-getVelocity-.md',
    'pages/gsap-com/docs/v3/Plugins/DrawSVGPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/Physics2DPlugin.md',
  ],
  added: '2026-12-19',
});
