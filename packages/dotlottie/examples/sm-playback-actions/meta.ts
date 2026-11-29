// dotlottie example: SetFrame and SetProgress actions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SetFrame and SetProgress actions',
  summary:
    'A state that does not autoplay can still be steered: a SetProgress action jumps to a percentage of the animation (0 to 100 in 0.83.2, not the 0 to 1 the docs state), and SetFrame to a frame given as a number or as a `$`-prefixed Numeric input. The page posts the pointer events that trigger them.',
  section: 'State machines',
  tags: ['SetFrame', 'SetProgress', '$input', 'stateMachinePostClickEvent', 'stateMachinePostPointerDownEvent'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
