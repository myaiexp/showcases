// Resting pose of a card at a given depth in the stack
export const pose = (depth: number, ch: number) => ({
  x: 0,
  y: Math.min(depth, 3) * ch * 0.042,
  scale: 1 - Math.min(depth, 3) * 0.05,
  rotate: 0,
  opacity: depth > 2 ? 0 : 1,
});

