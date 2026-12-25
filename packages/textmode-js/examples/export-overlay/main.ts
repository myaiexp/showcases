// Export overlay: the plugin's own panel, shown, moved and given new defaults from code
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit } from '../../shared/export-kit.ts';

const mount: Mount = (el, ctx) => {
  const { stage, t, pane } = createExportStage(el, ctx, 'The panel floats over the page. Right: its current defaults.');
  t.draw(() => drawOrbit(t));

  const text = document.createElement('pre');
  text.style.cssText = 'margin:0;padding:8px;font:inherit;';
  pane.append(text);
  const show = (): void => {
    const { format, gif, image, svg } = t.exportOverlay.getDefaults();
    text.textContent = [
      `opens on  ${format}`,
      `image     ${image.format} at ${image.scale}x`,
      `gif       ${gif.frameCount} frames, ${gif.frameRate} fps`,
      `svg       ${svg.drawMode}, stroke ${svg.strokeWidth}`,
    ].join('\n');
  };
  const small = (on: boolean): void => {
    if (on) t.exportOverlay.setDefaults({ format: 'gif', gif: { frameCount: 24, frameRate: 12 }, image: { format: 'webp', scale: 0.5 } });
    else t.exportOverlay.resetDefaults();
    show();
  };
  show();
  // A card has no room for the panel, and it would float over the gallery: only its settings change there.
  if (stage.preview) stage.every(1500, (i) => small(i % 2 === 0));

  stage.button('toggle()', { onClick: () => t.exportOverlay.toggle() });
  stage.button('Move right', { onClick: () => t.exportOverlay.setPosition({ offsetX: Math.round(stage.size.width / 2) + 16, offsetY: 16 }) });
  stage.button('resetPosition()', { onClick: () => t.exportOverlay.resetPosition() });
  stage.toggle('Small-file defaults', { checked: false, onChange: small });
  return stage.dispose;
};

export default mount;
