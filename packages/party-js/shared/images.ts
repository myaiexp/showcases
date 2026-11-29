// Pictures painted in code for image-shape particles, so nothing loads a URL

const cache = new Map<string, HTMLCanvasElement>();

function paint(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d')!);
    cache.set(key, c);
  }
  return c;
}

/** A small app logo: a rounded tile with a gradient and a white "p". 128×128. */
export function logo(): HTMLCanvasElement {
  return paint('logo', 128, 128, (g) => {
    const grad = g.createLinearGradient(0, 0, 128, 128);
    grad.addColorStop(0, '#ff5a5f');
    grad.addColorStop(1, '#7b61ff');
    g.fillStyle = grad;
    g.beginPath();
    g.roundRect(4, 4, 120, 120, 28);
    g.fill();
    g.fillStyle = '#fff';
    g.font = 'bold 88px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('p', 64, 58);
  });
}

/** A tiny landscape photo stand-in: sky, sun and hills, wider than tall. 160×100. */
export function photo(): HTMLCanvasElement {
  return paint('photo', 160, 100, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 100);
    sky.addColorStop(0, '#2b4c8c');
    sky.addColorStop(1, '#f4a259');
    g.fillStyle = sky;
    g.fillRect(0, 0, 160, 100);
    g.fillStyle = '#ffe08a';
    g.beginPath();
    g.arc(110, 52, 16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2d6a4f';
    g.beginPath();
    g.moveTo(0, 100);
    g.quadraticCurveTo(40, 50, 90, 80);
    g.quadraticCurveTo(130, 60, 160, 78);
    g.lineTo(160, 100);
    g.fill();
    g.strokeStyle = '#fff';
    g.lineWidth = 6;
    g.strokeRect(3, 3, 154, 94);
  });
}

/** A gold coin face with a star, 96×96, for picture particles that keep their own colours. */
export function coin(): HTMLCanvasElement {
  return paint('coin', 96, 96, (g) => {
    const grad = g.createRadialGradient(36, 34, 6, 48, 48, 48);
    grad.addColorStop(0, '#fff2b0');
    grad.addColorStop(0.6, '#f2c230');
    grad.addColorStop(1, '#a8740c');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(48, 48, 46, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#8a5d06';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(48, 48, 36, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#8a5d06';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 9 : 22;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      g.lineTo(48 + Math.cos(a) * r, 48 + Math.sin(a) * r);
    }
    g.fill();
  });
}
