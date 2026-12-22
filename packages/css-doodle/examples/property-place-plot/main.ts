// @place takes points from @plot: twenty-four cells on a circle
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 24x1 / 100%;
    :container {
      rotate: @t(*20deg);
    }
    @size: 8%;
    @place: @plot(r: .8);
    border-radius: 50%;
    background: #e6437d;
  `,
  backdrop: false,
});
