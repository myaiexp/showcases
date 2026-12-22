// @odd selects the cells where column plus row is even, the complement of @even
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  doodles: [
    { label: "5 × 5", code: `
      @grid: 5 / 100%;
      @content: @i;
      
      @odd {
        background: #e6437d;
        color: #fff;
        animation: p 1.6s ease-in-out infinite alternate;
        @keyframes p {
          to { scale: .6 }
        }
      }
    ` },
    { label: "4 × 4", code: `
      @grid: 4 / 100%;
      @content: @i;
      
      @odd {
        background: #e6437d;
        color: #fff;
        animation: p 1.6s ease-in-out infinite alternate;
        @keyframes p {
          to { scale: .6 }
        }
      }
    ` },
  ],
  backdrop: false,
});
