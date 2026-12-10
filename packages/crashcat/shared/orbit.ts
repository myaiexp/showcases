// Drag-to-orbit and wheel zoom around a target point, with an idle auto-rotate
import * as THREE from 'three';

export interface Orbit {
  /** The point the camera circles and looks at. Move it and the camera follows. */
  target: THREE.Vector3;
  /** Auto-rotate speed in rad/s; it stops for good once the reader drags. */
  autoRotate: number;
  /** Distance from the target. */
  radius: number;
  update(dt: number): void;
  dispose(): void;
}

/**
 * Keeps the camera on a sphere around `target`. In a card (`interactive: false`) it only
 * auto-rotates; in the full view a left or right drag orbits and the wheel zooms.
 */
export function createOrbit(
  camera: THREE.Camera,
  canvas: HTMLCanvasElement,
  target: THREE.Vector3,
  { interactive, autoRotate }: { interactive: boolean; autoRotate: number },
): Orbit {
  const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
  const ac = new AbortController();
  let dragging = false;
  const orbit: Orbit = {
    target,
    autoRotate,
    get radius() {
      return spherical.radius;
    },
    set radius(r: number) {
      spherical.radius = r;
    },
    update(dt) {
      spherical.theta += orbit.autoRotate * dt;
      spherical.phi = THREE.MathUtils.clamp(spherical.phi, 0.05, Math.PI / 2 - 0.02);
      camera.position.setFromSpherical(spherical).add(target);
      camera.lookAt(target);
    },
    dispose: () => ac.abort(),
  };

  if (interactive) {
    const { signal } = ac;
    let down: { x: number; y: number; last: { x: number; y: number } } | null = null;
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        down = { x: e.clientX, y: e.clientY, last: { x: e.clientX, y: e.clientY } };
        dragging = false;
      },
      { signal },
    );
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!down) return;
        if (!dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
          dragging = true;
          orbit.autoRotate = 0;
          canvas.setPointerCapture(e.pointerId);
          canvas.style.cursor = 'grabbing';
        }
        if (!dragging) return;
        spherical.theta -= (e.clientX - down.last.x) * 0.008;
        spherical.phi -= (e.clientY - down.last.y) * 0.008;
        down.last = { x: e.clientX, y: e.clientY };
      },
      { signal },
    );
    const end = (): void => {
      down = null;
      dragging = false;
      canvas.style.cursor = '';
    };
    canvas.addEventListener('pointerup', end, { signal });
    canvas.addEventListener('pointercancel', end, { signal });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        spherical.radius = THREE.MathUtils.clamp(spherical.radius * Math.exp(e.deltaY * 0.001), 1, 200);
      },
      { signal, passive: false },
    );
  }
  return orbit;
}
