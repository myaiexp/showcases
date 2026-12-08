// video.AUTO picks WebGPU, WebGL 2 or Canvas at run time: ask the renderer what it can do
import { Application, Sprite, Text, Tween, video } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  // AUTO after the spread (which pins WebGL 2): the same code runs on a different renderer per machine.
  // failIfMajorPerformanceCaveat stays false from stage.settings so a software GPU is still accepted.
  const app = new Application(640, 360, { ...stage.settings, renderer: video.AUTO, backgroundColor: '#101a2c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#101a2c');

  const r = app.renderer;
  // Prefer a capability flag to comparing r.type with a string.
  const flags: [string, unknown][] = [
    ['renderer.type', r.type],
    ['shaderLanguage', r.shaderLanguage],
    ['supportsDepthBuffer', r.supportsDepthBuffer],
    ['supportsShaderTileLayers', r.supportsShaderTileLayers],
    ['supportsRetainedMesh', r.supportsRetainedMesh],
    ['supportsInstancing', r.supportsInstancing],
    ['supportsHDR', r.supportsHDR],
    ['supportsHDROutput', r.supportsHDROutput],
    ['isContextValid', r.isContextValid],
  ];
  const text = flags.map(([k, v]) => `${k.padEnd(26)} ${String(v)}`).join('\n');
  app.world.addChild(new Text(40, 40, { font: 'monospace', size: 16, fillStyle: '#d6ecff', textBaseline: 'top', text }), 2);

  const verdicts = [
    `shader effects: ${r.shaderLanguage ? 'available (' + r.shaderLanguage + ')' : 'inert (Canvas)'}`,
    `Camera3d / Mesh: ${r.supportsDepthBuffer ? 'available' : 'needs WebGL 2 or WebGPU'}`,
    `GPU tile layers: ${r.supportsShaderTileLayers ? 'available' : 'per-tile CPU path'}`,
  ];
  app.world.addChild(new Text(40, 250, { font: 'sans-serif', size: 15, fillStyle: '#ffd23f', textBaseline: 'top', text: verdicts.join('\n') }), 2);

  const orb = new Sprite(570, 70, { image: paintOrb(50, 190) });
  app.world.addChild(orb, 2);
  new Tween(orb.pos).to({ y: 300 }, { duration: 1800, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();

  stage.caption(`got: ${r.type}`);
  const out = stage.readout();
  if (out) out.textContent = text;
});
