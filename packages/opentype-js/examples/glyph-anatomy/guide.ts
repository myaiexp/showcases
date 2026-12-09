// A labelled dashed guide line across the pane
export function drawGuide(c: CanvasRenderingContext2D, label: string, y: number, width: number): void {
  c.save();
  c.strokeStyle = label === 'baseline' ? 'rgba(255, 200, 87, 0.7)' : 'rgba(232, 230, 227, 0.22)';
  c.setLineDash(label === 'baseline' ? [] : [4, 4]);
  c.beginPath();
  c.moveTo(0, y);
  c.lineTo(width, y);
  c.stroke();
  c.fillStyle = 'rgba(232, 230, 227, 0.55)';
  c.font = '11px system-ui, sans-serif';
  c.fillText(label, 8, y - 4);
  c.restore();
}
