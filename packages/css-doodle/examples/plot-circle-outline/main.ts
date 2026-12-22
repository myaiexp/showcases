// Plot cells along an outline
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 24x1 / 100%;
      @size: 8%;
      border-radius: 50%;
      background: #000;
      @place: @plot(r: .8);
    `,
});
