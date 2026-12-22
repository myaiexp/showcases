// Letters traced into an outline
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 4 / 100% _2px;
      background: #000;
      clip-path: @shape(
        text: @p([A-Z]);
        font: 900 serif;
        scale: .8;
      );
      transition: .5s;
    `,
    reroll: true,
});
