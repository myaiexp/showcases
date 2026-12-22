// About one palette in four is a smooth gradient
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 9x1 / 100%;
      background: @pn(@palette(9));
    `,
    reroll: true,
    say: "Redraw until a smooth ramp shows up",
});
