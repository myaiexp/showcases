// A dark city skyline along the bottom of the scene, in front of the rockets
/** Appends a row of building silhouettes with a few lit windows; the stage removes it. */
export function skyline(scene: HTMLElement, height: number): void {
  const row = document.createElement('div');
  row.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:${height}px;display:flex;
    align-items:flex-end;gap:2px;pointer-events:none;z-index:2`;
  // A fixed pseudo-random sequence, so the skyline is the same on every mount.
  let seed = 7;
  const rand = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 28; i++) {
    const b = document.createElement('div');
    const h = height * (0.35 + rand() * 0.65);
    b.style.cssText = `flex:${1 + rand()};height:${h}px;background:#05070b;position:relative;overflow:hidden`;
    for (let w = 0; w < 3; w++) {
      if (rand() < 0.5) continue;
      const win = document.createElement('i');
      win.style.cssText = `position:absolute;width:3px;height:4px;background:#f6d27a;opacity:0.7;
        left:${20 + rand() * 60}%;top:${10 + rand() * 70}%`;
      b.append(win);
    }
    row.append(b);
  }
  scene.append(row);
}
