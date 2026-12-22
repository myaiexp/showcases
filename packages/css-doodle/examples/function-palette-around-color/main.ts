// @palette(5, #e6437d) keeps your color second
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    doodles: [
      { label: "(5, #e6437d)", code: `
      @grid: 5x1 / 100%;
      background: @pn(@palette(5, #e6437d));
    ` },
      { label: "(#e6437d, 5)", code: `
      @grid: 5x1 / 100%;
      background: @pn(@palette(#e6437d, 5));
    ` },
    ],
    reroll: true,
    say: "The pink stays second; the rest changes with the seed",
});
