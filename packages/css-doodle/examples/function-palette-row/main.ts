// @palette gives a seeded list of matching colors
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 5x1 / 100%;
      background: @pn(@palette());
    `,
    reroll: true,
    say: "@palette() is a comma list of five colors; the seed chooses it",
});
