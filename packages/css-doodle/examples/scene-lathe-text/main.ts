// lathe { text: 'abc' }: turning every letter
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 1 / 100%;
    @content: @scene(
      lathe { text: 'abc'; fill: #3a86ff }
      view: 30t 25;
    );
  `,
  say: "Text starts at the axis",
  backdrop: false,
});
