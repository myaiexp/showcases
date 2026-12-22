// Packed circles
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 160x1 / 100%;
      background: red;
      clip-path: @tile.circle(r: cos(2t); gap: .4);
    `,
    reroll: true,
});
