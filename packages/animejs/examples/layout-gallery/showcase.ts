// animejs showcase: Layout Gallery
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Layout Gallery',
  summary:
    'A mineral drawer where every change is a layout animation: filter chips make specimens leave and enter on a stagger, sorting and the grid/list switch reflow every tile, and a tile morphs into its detail card through shared layout ids.',
  tags: ['createLayout', 'layout.update', 'data-layout-id', 'enterFrom', 'leaveTo', 'swapAt', 'stagger', 'createScope'],
  docs: [
    'pages/animejs-com/documentation/layout.md',
    'pages/animejs-com/documentation/layout/common-auto-layout-gotchas.md',
    'pages/animejs-com/documentation/layout/layout-id-attribute.md',
    'pages/animejs-com/documentation/layout/layout-methods/update.md',
    'pages/animejs-com/documentation/layout/layout-settings/children.md',
    'pages/animejs-com/documentation/layout/usage/enter-layout-animation.md',
    'pages/animejs-com/documentation/layout/usage/exit-layout-animation.md',
    'pages/animejs-com/documentation/layout/usage/staggered-layout-animation.md',
    'pages/animejs-com/documentation/layout/usage/animate-modal-dialog.md',
    'pages/animejs-com/documentation/layout/states-parameters/swapAt.md',
    'pages/animejs-com/documentation/layout/states-parameters/leaveTo.md',
    'pages/animejs-com/documentation/utilities/stagger.md',
    'pages/animejs-com/documentation/utilities/stagger/stagger-parameters/stagger-from.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
