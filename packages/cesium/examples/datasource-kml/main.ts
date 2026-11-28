// KmlDataSource.load of a parsed KML document: styled placemarks
import { Cartesian3, CesiumWidget, HeadingPitchRange, KmlDataSource } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';

// KML colours are aabbggrr hex.
const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Inline KML</name>
  <Style id="stop"><IconStyle><color>ff3b30ff</color><scale>1.3</scale></IconStyle><LabelStyle><scale>1.1</scale></LabelStyle></Style>
  <Style id="route"><LineStyle><color>ff00d7ff</color><width>5</width></LineStyle></Style>
  <Style id="zone"><PolyStyle><color>8800a5ff</color></PolyStyle><LineStyle><color>ffffffff</color><width>2</width></LineStyle></Style>
  <Placemark><name>Start</name><description>&lt;b&gt;First stop&lt;/b&gt;</description><styleUrl>#stop</styleUrl><Point><coordinates>6,46,0</coordinates></Point></Placemark>
  <Placemark><name>End</name><styleUrl>#stop</styleUrl><Point><coordinates>17,48,0</coordinates></Point></Placemark>
  <Placemark><name>Route</name><styleUrl>#route</styleUrl><LineString><tessellate>1</tessellate><coordinates>6,46,0 9,47.5,0 12,47,0 17,48,0</coordinates></LineString></Placemark>
  <Placemark><name>Zone</name><styleUrl>#zone</styleUrl><Polygon><outerBoundaryIs><LinearRing><coordinates>10,43,0 14,43,0 14,45.5,0 10,45.5,0 10,43,0</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>
</Document></kml>`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(11.5, 46), new HeadingPitchRange(0, -1.0, stage.preview ? 2.2e6 : 1.8e6));
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.1));
  // KmlDataSource needs the camera and canvas (for view-dependent KML features); the data is a parsed XML Document.
  const doc = new DOMParser().parseFromString(kml, 'text/xml');
  void KmlDataSource.load(doc, { camera: widget.scene.camera, canvas: widget.scene.canvas }).then((ds) => {
    if (stage.disposed) return;
    widget.dataSources.add(ds);
    if (stage.bar) toggle(stage.bar, 'show', true, (v) => (ds.show = v));
  });
  return () => stage.dispose();
};

export default mount;
