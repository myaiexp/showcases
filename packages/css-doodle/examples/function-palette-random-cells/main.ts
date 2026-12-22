// @p(@palette()) colors a grid of dots
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 10 / 100%;
      margin: 6%;
      border-radius: 50%;
      background: @p(@palette());
    `,
    reroll: true,
    say: "background: @p(@palette())",
});
