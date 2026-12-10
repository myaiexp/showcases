// Cloud classification: colour points by their ASPRS class and hide classes one by one
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { BUILDING, GROUND, VEGETATION, WATER, makeCloud, surveyView } from '../../shared/b-cloud.ts';

const CLASSES: [string, number][] = [
  ['Ground', GROUND],
  ['Vegetation', VEGETATION],
  ['Buildings', BUILDING],
  ['Water', WATER],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source });
  points.pointSize = 3;

  // The 'Classification' attribute is coloured through a table of 256 classes (ASPRS by default).
  // Attributes can be chosen once the source is read, which is when add() resolves.
  const classes = points.getAttributeClassifications('Classification');
  void instance.add(points).then(() => points.setActiveAttribute('Classification'));

  stage.orbit(instance, surveyView(cloud.floor));
  for (const [label, code] of CLASSES) {
    stage.toggle(label, {
      checked: true,
      onChange: (on) => {
        classes[code]!.visible = on; // the table is read at the next render
        instance.notifyChange(points);
      },
    });
  }
  if (ctx.preview) {
    // Cards cannot be clicked: hide the vegetation every few seconds instead.
    stage.every(2500, (n) => {
      classes[VEGETATION]!.visible = n % 2 === 0;
      instance.notifyChange(points);
    });
  }
  stage.say('setActiveAttribute("Classification"): every class has a colour and a visible flag');
  return stage.dispose;
};

export default mount;
