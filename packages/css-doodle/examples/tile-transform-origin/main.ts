// Pieces that pulse in place
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 40x1 / 100%;
      background: #e6437d;
      clip-path: @tile.hex(circle);
      animation: pulse 2s infinite alternate;
      animation-delay: @r(-2s);
      @keyframes pulse {
        to { scale: .3 }
      };
    `,
});
