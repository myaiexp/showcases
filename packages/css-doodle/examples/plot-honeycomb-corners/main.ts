// Honeycomb corners with op: d
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    variants: [
      {
        label: "centres",
        code: `
            @grid: 150x1 / 100%;
            @size: 3%;
            border-radius: 50%;
            background: #2a9d8f;
            @place: @plot.hex(circle; scale: .9);
        `,
      },
      {
        label: "op: d",
        code: `
            @grid: 150x1 / 100%;
            @size: 3%;
            border-radius: 50%;
            background: #2a9d8f;
            @place: @plot.hex(circle; scale: .9; op: d);
        `,
      },
    ],
});
