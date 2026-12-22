// A radial light per region
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 60x1 / 100% / #000;
      background: radial-gradient(8% 8% at @tile.xy,
        #fff 15%, #48cae4 30%, #023e8a
      );
      clip-path: @tile.voronoi(gap: .6);
    `,
    reroll: true,
});
