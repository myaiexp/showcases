// Plot inside @m: one cell holds the shape
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100% / #f4f1ea;
      background: @m50(
        radial-gradient(#000 50%, #0000 0)
        @plot(r: .8) / 5px 5px
        no-repeat
      );
    `,
});
