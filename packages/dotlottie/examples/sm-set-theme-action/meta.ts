// dotlottie example: SetTheme as a state-machine action
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SetTheme as a state-machine action',
  summary:
    'A Click on a named layer runs `SetTheme` with a theme id, and the middle square sets a String input first and then runs `SetTheme` with `$name`, reading the id from that input. The .lottie, its themes and its machine are all written in this page.',
  section: 'State machines',
  tags: ['SetTheme', 'SetString', '$input', 'zipDotLottie', 'stateMachineLoad', 'themes'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/theming/specification-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
