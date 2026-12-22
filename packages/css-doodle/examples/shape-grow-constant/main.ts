// Grow by a length
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    variants: [
      {
        label: "grow: -0.2",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              square;
              scale: .5;
              grow: -0.2
            );
        `,
      },
      {
        label: "grow: 0",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              square;
              scale: .5;
              grow: 0
            );
        `,
      },
      {
        label: "grow: 0.1",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              square;
              scale: .5;
              grow: 0.1
            );
        `,
      },
      {
        label: "grow: 0.25",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              square;
              scale: .5;
              grow: 0.25
            );
        `,
      },
    ],
});
