// @media wraps rules in a doodle the way it does in CSS
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 5 / 100% _1px;
    background: #e6437d;
    
    @media (prefers-reduced-motion: no-preference) {
      animation: b 1.2s calc(@i * -.12s) infinite alternate;
      @keyframes b {
        to { scale: .5 }
      }
    }
    
    @media (hover: hover) {
      :hover {
        background: #fff;
      }
    }
    
    @media (prefers-color-scheme: light) {
      background: #333;
    }
  `,
  backdrop: false,
});
