// The @shape: directive and the function
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    doodles: [
      {
        label: "@shape: heart",
        code: `
            @grid: 1 / 100%;
            background: #000;
            @shape: heart;
        `,
      },
      {
        label: "@shape(heart; scale: .5)",
        code: `
            @grid: 1 / 100%;
            background: #000;
            clip-path: @shape(
              heart; scale: .5
            );
        `,
      },
    ],
});
