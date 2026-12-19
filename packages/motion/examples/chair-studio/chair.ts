// The Halden armchair built from Three.js primitives
import { THREE } from '../../shared/three.ts';
import { FABRICS, FINISHES, PARTS, type PartInfo } from './data.ts';

export interface Chair {
  /** Holds everything that scales or lifts as a whole (the explode). */
  root: THREE.Group;
  /** The turntable: the chair and its plinth, turned by the spin. */
  spin: THREE.Group;
  parts: Record<PartInfo['id'], THREE.Group>;
  anchors: Record<PartInfo['id'], THREE.Object3D>;
  /** Fabric meshes, top of the chair first, so a stagger runs down it. */
  fabric: THREE.Mesh[];
  /** Wood or metal meshes: the arm caps, then the legs. */
  finish: THREE.Mesh[];
}

/** A slab w x h x d whose edges are rounded by a bevel of `r`: a rounded rectangle, extruded with bevelled ends. */
function pillow(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const sw = w - 2 * r;
  const sd = d - 2 * r;
  const k = Math.min(r, sw / 2, sd / 2);
  const x = sw / 2;
  const y = sd / 2;
  const s = new THREE.Shape();
  s.moveTo(-x + k, -y);
  s.lineTo(x - k, -y);
  s.absarc(x - k, -y + k, k, -Math.PI / 2, 0, false);
  s.lineTo(x, y - k);
  s.absarc(x - k, y - k, k, 0, Math.PI / 2, false);
  s.lineTo(-x + k, y);
  s.absarc(-x + k, y - k, k, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + k);
  s.absarc(-x + k, -y + k, k, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 8 });
  g.rotateX(-Math.PI / 2);
  g.center();
  return g;
}

const fabricMat = (): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color: FABRICS[0]!.colour, roughness: 0.96 });
const finishMat = (): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color: FINISHES[0]!.colour, roughness: FINISHES[0]!.rough, metalness: 0.05 });

export function buildChair(scene: THREE.Scene): Chair {
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);
  scene.add(root);

  const parts = {} as Chair['parts'];
  const anchors = {} as Chair['anchors'];
  for (const p of PARTS) {
    const g = new THREE.Group();
    g.name = p.id;
    parts[p.id] = g;
    const a = new THREE.Object3D();
    a.position.set(...p.anchor);
    g.add(a);
    anchors[p.id] = a;
    spin.add(g);
  }

  const slab = (part: PartInfo['id'], w: number, h: number, d: number, r: number, at: [number, number, number], tilt = 0): THREE.Mesh => {
    const m = new THREE.Mesh(pillow(w, h, d, r), fabricMat());
    m.position.set(...at);
    m.rotation.x = tilt;
    parts[part].add(m);
    return m;
  };
  const backCushion = slab('back', 1.3, 0.8, 0.24, 0.1, [0, 1.32, -0.4]);
  backCushion.rotation.x = -0.16;
  const seatCushion = slab('seat', 1.3, 0.26, 1.08, 0.11, [0, 0.84, 0.22]);
  const backShell = slab('frame', 1.92, 1.0, 0.3, 0.12, [0, 1.2, -0.68]);
  backShell.rotation.x = -0.1;
  const armL = slab('frame', 0.3, 0.6, 1.5, 0.11, [-0.81, 0.95, 0.0]);
  const armR = slab('frame', 0.3, 0.6, 1.5, 0.11, [0.81, 0.95, 0.0]);
  const base = slab('frame', 1.92, 0.4, 1.56, 0.1, [0, 0.5, 0]);
  const fabric = [backCushion, backShell, armL, armR, seatCushion, base];

  const finish: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 1.2, 6, 14), finishMat());
    cap.rotation.x = Math.PI / 2;
    cap.position.set(side * 0.81, 1.28, 0);
    parts.caps.add(cap);
    finish.push(cap);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.036, 0.42, 20), finishMat());
      leg.position.set(sx * 0.74, 0.19, sz * 0.58);
      leg.rotation.set(sz * 0.07, 0, -sx * 0.07);
      parts.legs.add(leg);
      finish.push(leg);
    }
  }

  // A turntable plinth with a tick on its rim, so the turn reads even when the chair is symmetrical to the eye.
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.55, 0.08, 72), new THREE.MeshStandardMaterial({ color: '#e8dfd2', roughness: 0.9 }));
  plinth.position.y = -0.04;
  const tick = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.05), new THREE.MeshStandardMaterial({ color: '#b5532f', roughness: 0.6 }));
  tick.position.set(0, 0.002, 2.38);
  spin.add(plinth, tick);

  // A soft contact shadow under the chair: a radial gradient on a plane (the stage frees its texture).
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const gr = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    gr.addColorStop(0, 'rgba(40,28,16,0.5)');
    gr.addColorStop(1, 'rgba(40,28,16,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 128, 128);
  }
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.006;
  root.add(shade);

  const fill = new THREE.DirectionalLight(0xffe6cc, 0.7);
  fill.position.set(-4, 2.5, -3);
  scene.add(fill);

  return { root, spin, parts, anchors, fabric, finish };
}
