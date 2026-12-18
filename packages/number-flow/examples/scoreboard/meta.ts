// number-flow example: Scoreboard
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scoreboard',
  summary:
    'A basketball scoreboard: scores padded to three digits with minimumIntegerDigits jump by 1, 2 or 3, while a game clock and a 24-second shot clock count down with trend -1, the seconds wrapping from :00 to :59 through digits.',
  section: 'Highlights',
  tags: ['update', 'trend', 'digits', 'minimumIntegerDigits'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
