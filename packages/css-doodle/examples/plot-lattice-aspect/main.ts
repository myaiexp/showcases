// Aspect for a wide frame
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 160x1 / 100% 56%;
      @size: 3%;
      border-radius: 50%;
      background: #e6437d;
      @place: @plot.hex(
        circle;
        aspect: 16 / 9;
      );
    `,
    frame: 'wide',
});
