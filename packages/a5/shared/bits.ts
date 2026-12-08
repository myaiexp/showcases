// A row of 64 coloured boxes showing a 64-bit value, most significant bit first
//
// Drawing only: which bits mean what (origin, curve, tag) is decided by the example's own code,
// passed in as `colorOf(bit)`, so the encoding rules stay in the example's source.

export interface BitStrip {
  el: HTMLDivElement;
  /** Shows `value`; bit 63 is drawn first. `colorOf(bit)` colours each box (bit 0 = least significant). */
  set(value: bigint, colorOf: (bit: number, on: boolean) => string): void;
}

/** A strip of 64 boxes, `box` px wide each (default: fits `width`). */
export function bitStrip(parent: HTMLElement, width: number, box?: number): BitStrip {
  const size = box ?? Math.max(3, Math.floor((width - 8) / 64));
  const el = document.createElement('div');
  el.style.cssText = `display:grid;grid-template-columns:repeat(64,${size}px);gap:0;justify-content:center;
    font:${Math.max(7, size - 3)}px/1 ui-monospace,monospace`;
  const cells: HTMLSpanElement[] = [];
  for (let i = 0; i < 64; i++) {
    const c = document.createElement('span');
    c.style.cssText = `display:flex;align-items:center;justify-content:center;height:${Math.round(size * 1.5)}px;
      color:#0b1220;border-right:1px solid rgba(11,18,32,${i % 4 === 3 ? 0.9 : 0.25})`;
    cells.push(c);
  }
  el.append(...cells);
  parent.append(el);
  return {
    el,
    set(value, colorOf) {
      for (let i = 0; i < 64; i++) {
        const bit = 63 - i;
        const on = ((value >> BigInt(bit)) & 1n) === 1n;
        const c = cells[i]!;
        c.style.background = colorOf(bit, on);
        c.textContent = size >= 9 ? (on ? '1' : '0') : '';
        c.style.opacity = on ? '1' : '0.55';
      }
    },
  };
}

/** The value as 64 binary digits, grouped in fours. */
export const binary = (value: bigint): string =>
  BigInt.asUintN(64, value).toString(2).padStart(64, '0').replace(/(.{4})(?=.)/g, '$1 ');
