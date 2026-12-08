// Transparency in 3D: opacity fades, and an additive glow needs transparent: true
import { Application, Camera3d, event, Light3d, Mesh, Sprite3d, timer } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { cubeGeometry, sphereGeometry } from '../../shared/mesh-shapes.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0d1220', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0d1220');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 5000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.5, -0.35, 1000);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.4, 0.7, 0.5] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.35 }));

  // A solid cube behind, two glass panes in front: fractional alpha goes to the transparent pass.
  const solid = new Mesh(0, 0, { ...cubeGeometry(), width: 200, lit: true });
  solid.setTint('#e0604a');
  app.world.addChild(solid, 100);

  const glass = [-120, 120].map((x, i) => {
    const pane = new Mesh(x, 0, { ...cubeGeometry(), width: 220, lit: true });
    pane.scale(0.3, 1.2, 1); // a thin tall pane
    pane.setTint(i ? '#4aa0e0' : '#60e0a0');
    pane.setOpacity(0.4);
    app.world.addChild(pane, -150 - i * 40);
    return pane;
  });

  // A soft glow quad: gradient alpha, so it must opt into blending, and additive makes it light.
  const [blob, g] = makeCanvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,230,140,1)');
  grad.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const glow = new Sprite3d(0, -170, { image: blob, billboard: true, transparent: true, width: 260, height: 260, depthTest: false });
  glow.blendMode = 'additive';
  app.world.addChild(glow, 0);

  const orb = new Mesh(0, 160, { ...sphereGeometry(), width: 90, lit: true });
  orb.setTint('#f0c040');
  app.world.addChild(orb, -300);

  event.on(event.GAME_UPDATE, () => {
    const t = timer.getTime() / 1000;
    glass.forEach((p, i) => (p.pos.x = (i ? 1 : -1) * (120 + Math.sin(t + i) * 60)));
    glow.setOpacity(0.6 + 0.4 * Math.sin(t * 2));
  });

  slider(stage.bar, 'glass opacity', [0.05, 1, 0.05], 0.4, (v) => glass.forEach((p) => p.setOpacity(v)));
  stage.caption('setOpacity + transparent + additive');
});
