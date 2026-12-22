// the probability is an expression: it grows towards the bottom of the grid
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 24 / 100% _1px;
    
    @random((y - 1) / Y) {
      background: #e6437d;
    }
  `,
  reroll: true,
  backdrop: false,
});
