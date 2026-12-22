// Shifting columns instead
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    variants: [
      {
        label: "shift: .5 0",
        code: `
            @grid: 60x1 / 100% / #eee6dc;
            background: hsl(@R(120, 240, 2, 8) 60% 50%);
            clip-path: @tile.grid(shift: .5 0; gap: .8);
        `,
      },
      {
        label: "shift: 0 .3",
        code: `
            @grid: 60x1 / 100% / #eee6dc;
            background: hsl(@R(120, 240, 2, 8) 60% 50%);
            clip-path: @tile.grid(shift: 0 .3; gap: .8);
        `,
      },
      {
        label: "shift: 0 .5",
        code: `
            @grid: 60x1 / 100% / #eee6dc;
            background: hsl(@R(120, 240, 2, 8) 60% 50%);
            clip-path: @tile.grid(shift: 0 .5; gap: .8);
        `,
      },
    ],
    reroll: true,
});
