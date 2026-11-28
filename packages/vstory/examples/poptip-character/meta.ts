// VStory example: PopTip character
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'PopTip character',
  summary:
    'A PopTip character from @visactor/vstory-external: a speech-bubble tip with a title, content and a pointer, placed on a rect it is annotating. registerPopTip and registerPopTipAction have to be called first because registerAll leaves the externals out.',
  section: 'Extensions',
  tags: ['PopTip', 'registerPopTip', 'vstory-external', 'title', 'content', 'position'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/extend/Custom_Character.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
