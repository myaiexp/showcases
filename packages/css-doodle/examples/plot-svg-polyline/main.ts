// A polyline from @Plot points
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100% / #f4f1ea;
      background: @svg(
        viewBox: -1 -1 2 2;
        polyline {
          points: @Plot(points: 360; r: t / 20; turn: 3);
          fill: none;
          stroke: #000;
          stroke-width: .02;
        }
      );
    `,
});
