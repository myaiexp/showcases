// dotlottie example: OpenUrl held back by openUrlPolicy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'OpenUrl held back by openUrlPolicy',
  summary:
    'An `OpenUrl` action asks the host to open a page, so the player gates it: `stateMachineSetConfig({ openUrlPolicy })` takes a whitelist, and an empty one blocks everything. Both buttons below run OpenUrl; none opens a window, and the page counts the internal messages that would have carried it.',
  section: 'State machines',
  tags: ['OpenUrl', 'stateMachineSetConfig', 'openUrlPolicy', 'whitelist', 'stateMachineInternalMessage'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/interactivity/state-machines/specification-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/state-machines-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
