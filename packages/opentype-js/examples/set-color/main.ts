// palettes.setColor rewrites one CPAL entry and every layer using it follows
import type { Mount } from '@/types.ts';
import { colorFont, SLOT_NAMES } from '../../shared/color-font.ts';
import { ACCENT, createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a colour: setColor(slot, colour, 0) rewrites that CPAL entry, and the layers using it change.' });
  const font = colorFont();
  let slot = 0;
  let auto = stage.preview;
  let shown = '';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width / 4.4, stage.height * 0.5);
    font.getPath('ABCD', (stage.width - size * 4) / 2, stage.height / 2 + size * 0.3, size).draw(c);
    c.font = '14px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillStyle = ACCENT;
    c.fillText(stage.preview ? `setColor(${slot}, ${shown.replace('hsl', '')})` : `setColor(${slot}, '${shown}', 0)  // ${SLOT_NAMES[slot]}`, stage.width / 2, stage.height - 22);
  };

  stage.frame((t) => {
    if (!auto) return;
    shown = `hsl(${Math.round(t / 15) % 360}, 80%, 55%)`;
    font.palettes.setColor(slot, shown, 0);
    render();
  });

  const picker = stage.color('Colour', {
    value: '#ffb300',
    onInput: (hex) => {
      auto = false;
      shown = hex;
      font.palettes.setColor(slot, hex, 0);
      render();
    },
  });
  stage.select('Slot', {
    options: SLOT_NAMES.map((n, i) => ({ value: i, label: `${i}: ${n}` })),
    value: slot,
    onChange: (v) => {
      slot = v;
      picker?.set(font.palettes.getColor(v, 0, 'hex'));
      shown = font.palettes.getColor(v, 0, 'hex');
      render();
    },
  });
  if (!auto) {
    shown = font.palettes.getColor(0, 0, 'hex');
    render();
  }
  return stage.dispose;
};

export default mount;
