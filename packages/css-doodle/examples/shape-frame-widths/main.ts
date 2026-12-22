// Frame widths
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    variants: [
      {
        label: "frame: 0.05",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              heart;
              frame: 0.05
            );
        `,
      },
      {
        label: "frame: 0.15",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              heart;
              frame: 0.15
            );
        `,
      },
      {
        label: "frame: 0.3",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              heart;
              frame: 0.3
            );
        `,
      },
    ],
});
