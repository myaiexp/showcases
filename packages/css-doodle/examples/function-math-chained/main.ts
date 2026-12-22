// $(abs.sin(@i)) is $(abs(sin(@i)))
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    variants: [
      { label: "abs.sin", code: `
      @grid: 10 / 100% _1px;
      background: #000;
      opacity: $(abs.sin(@i));
    ` },
      { label: "abs.cos", code: `
      @grid: 10 / 100% _1px;
      background: #000;
      opacity: $(abs.cos(@i / 3));
    ` },
      { label: "sqrt.abs.sin", code: `
      @grid: 10 / 100% _1px;
      background: #000;
      opacity: $(sqrt.abs.sin(@i));
    ` },
    ],
    say: "opacity: $(abs.sin(@i))",
});
