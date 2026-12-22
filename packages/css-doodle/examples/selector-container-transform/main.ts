// :container transforms the grid or switches it to flexbox
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  variants: [
    { label: "rotate + scale", code: `
      @grid: 8 / 100%;
      
      :container {
        transform: rotate(45deg) scale(1.5);
        gap: 5px;
      }
      
      border: 1px solid #e6437d;
    ` },
    { label: "flex", code: `
      @grid: 4 / 100% _4px;
      
      :container {
        display: flex;
      }
      
      background: #e6437d;
      flex: @iI;
    ` },
  ],
  backdrop: false,
});
