// @stripe.@m40.@p composes into forty random bands
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: radial-gradient(
        @stripe.@m40.@p(#000, #e6437d, #ebbf4d)
      );
    `,
    reroll: true,
    say: "@stripe.@m40.@p(…) is @stripe(@m40(@p(…)))",
});
