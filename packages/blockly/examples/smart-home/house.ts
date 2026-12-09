// The simulated house: rooms, a resident, lights, heating and a clock

export interface HouseState {
  hour: number;
  minute: number;
  resident: string;
  lights: Record<string, number>;
  heating: number;
}

/** Room boxes on a 0..1 plan, keyed by the dropdown values. */
const PLAN: Record<string, { label: string; x: number; y: number; w: number; h: number }> = {
  KITCHEN: { label: 'Kitchen', x: 0.02, y: 0.02, w: 0.46, h: 0.42 },
  LIVING: { label: 'Living room', x: 0.52, y: 0.02, w: 0.46, h: 0.42 },
  BEDROOM: { label: 'Bedroom', x: 0.52, y: 0.56, w: 0.46, h: 0.42 },
  HALL: { label: 'Hall', x: 0.02, y: 0.56, w: 0.46, h: 0.42 },
};
export const ROOM_KEYS = Object.keys(PLAN);

export function isNight(s: HouseState): boolean {
  return s.hour >= 20 || s.hour < 6;
}

export function drawHouse(g: CanvasRenderingContext2D, s: HouseState) {
  const W = g.canvas.width;
  const H = g.canvas.height - 70;
  g.fillStyle = isNight(s) ? '#06070c' : '#1b2236';
  g.fillRect(0, 0, W, g.canvas.height);
  for (const [key, r] of Object.entries(PLAN)) {
    const level = s.lights[key] ?? 0;
    const x = r.x * W;
    const y = r.y * H;
    const w = r.w * W;
    const h = r.h * H;
    g.fillStyle = `rgba(255, 210, 110, ${0.08 + (level / 100) * 0.75})`;
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#c9d1e0';
    g.lineWidth = 4;
    g.strokeRect(x, y, w, h);
    g.fillStyle = level > 50 ? '#20160a' : '#e8ecf4';
    g.font = `bold ${Math.round(W / 22)}px system-ui, sans-serif`;
    g.fillText(r.label, x + 14, y + W / 18);
    g.font = `${Math.round(W / 26)}px system-ui, sans-serif`;
    g.fillText(`💡 ${level}%`, x + 14, y + h - 16);
    if (s.resident === key) {
      g.font = `${Math.round(W / 9)}px system-ui, sans-serif`;
      g.fillText('🧍', x + w - W / 7, y + h / 2 + W / 24);
    }
  }
  g.fillStyle = '#e8ecf4';
  g.font = `bold ${Math.round(W / 14)}px ui-monospace, monospace`;
  const time = `${String(s.hour).padStart(2, '0')}:${String(s.minute).padStart(2, '0')}`;
  g.fillText(`${isNight(s) ? '🌙' : '☀️'} ${time}`, 16, g.canvas.height - 18);
  g.fillText(`🔥 ${s.heating.toFixed(1)}°C`, W / 2 + 10, g.canvas.height - 18);
}
