// Cells along a letter's outline
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 120x1 / 100%;
      @size: 3%;
      border-radius: 50%;
      background: #f4a261;
      @place: @plot(
        text: S;
        font: 900 sans-serif;
        scale: .85;
      );
    `,
});
