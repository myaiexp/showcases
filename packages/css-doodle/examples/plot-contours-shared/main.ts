// Contours share the cells
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 60x1 / 100%;
      @size: 4%;
      border-radius: 50%;
      background: #9d4edd;
      @place: @plot(r: .9, .5);
    `,
});
