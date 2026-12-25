// Tune a directional light's shadow camera: frustum size and shadow map resolution
import type { DirectionalLight } from 'three';
import { sway } from '../../shared/card.ts';
import { q } from '../../shared/dom.ts';
import { slider } from '../../shared/controls.ts';
import { aframeExample } from '../../shared/frame.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-entity light="type: ambient; intensity: 0.5"></a-entity>
      <a-entity id="sun" light="type: directional; castShadow: true; intensity: 0.8; shadowCameraVisible: true;
                                 shadowCameraLeft: -3; shadowCameraRight: 3; shadowCameraTop: 3; shadowCameraBottom: -3;
                                 shadowCameraNear: 1; shadowCameraFar: 9; target: #aim;
                                 shadowMapWidth: 512; shadowMapHeight: 512" position="-3 5 -5"></a-entity>
      <a-entity id="aim" position="0 0 -4"></a-entity>
      <a-box position="-1.2 0.6 -4" width="1.2" height="1.2" depth="1.2" color="#EF2D5E" shadow></a-box>
      <a-sphere position="1.2 0.8 -4" radius="0.6" color="#4CC3D9" shadow
                animation="property: position; to: 3.6 0.8 -4; dur: 4000; dir: alternate; easing: easeInOutSine; loop: true"></a-sphere>
      <a-plane rotation="-90 0 0" position="0 0 -4" width="12" height="12" color="#8da3bf" shadow="receive: true"></a-plane>
    </a-scene>`,
  run(stage) {
    const sun = q(stage, '#sun');
    // A-Frame adds the outline under the light's entity, although it already has a world position: the entity's
    // would count twice. The scene itself is the place for it.
    stage.scene.object3D.add(sun.getObject3D('cameraHelper')!);
    let half = 3;
    let mapSize = 512;
    const caption = (): void => stage.caption(`shadowCameraVisible: true, frustum ±${half}, shadow map ${mapSize}`);
    caption();
    if (stage.preview) return sway(stage, { yaw: 6, pitch: 8 });
    const frustum = (v: number): void => {
      for (const side of ['Left', 'Bottom']) sun.setAttribute('light', `shadowCamera${side}`, -v);
      for (const side of ['Right', 'Top']) sun.setAttribute('light', `shadowCamera${side}`, v);
      half = v;
      caption();
    };
    slider(stage.bar!, 'frustum ±', [1, 8, 0.5], 3, frustum);
    slider(stage.bar!, 'shadow map size', [64, 2048, 64], 512, (v) => {
      sun.setAttribute('light', { shadowMapWidth: v, shadowMapHeight: v });
      // three.js sizes the map once, when there is none: free the old one so that the next frame makes a new one.
      const { shadow } = sun.getObject3D('light') as DirectionalLight;
      shadow!.dispose();
      shadow!.map = null;
      mapSize = v;
      caption();
    });
    slider(stage.bar!, 'shadowBias', [-0.002, 0.002, 0.0001], 0, (v) => sun.setAttribute('light', 'shadowBias', v));
  },
});
