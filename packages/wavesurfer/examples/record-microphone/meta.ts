// wavesurfer example: Record and Play Back
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Record and Play Back',
  summary:
    'Record from the real microphone with startMic, startRecording and stopRecording, then play the take back from the blob record-end delivers. Cards show a synthetic stand-in; the microphone is used only in the full view after a click.',
  section: 'Record',
  tags: ['RecordPlugin', 'startMic', 'startRecording', 'stopRecording', 'record-end', 'record-progress', 'loadBlob'],
  docs: ['repo/README.md', 'repo/src/plugins/record.ts', 'repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
