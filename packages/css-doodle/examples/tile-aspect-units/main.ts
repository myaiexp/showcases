// Pieces keep their shape in a wide doodle
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 60x1 / 12rem 6rem / #3b2410;
      background: hsl(@r(34, 44) 92% @r(52, 64)%);
      clip-path: @tile.hex(gap: 1.2);
    `,
    frame: 'wide',
});
