// utils.getUrlParameter reads a query parameter, or an empty string
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { cycleValues } from '../../shared/steps.ts';

/** Query strings the page is given in turn; '?' clears the query. */
const QUERIES = ['?', '?testing=aframe', '?testing=vr&missing='];

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #0d1420">
      <a-box color="#4CC3D9" position="0 1.5 -3" animation="property: rotation; to: 0 360 0; dur: 6000; easing: linear; loop: true"></a-box>
      ${board('board', '0 3.8 -4', 6.4, 1.4, 64)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const { getUrlParameter } = stage.AFRAME.utils;
    const log = createLog(stage, { board: '#board', caption: false });
    const show = (): void => {
      log.show(
        [
          `page query: "${location.search}"`,
          `getUrlParameter('testing') -> "${getUrlParameter('testing')}"`,
          `getUrlParameter('missing') -> "${getUrlParameter('missing')}"`,
        ].join('\n'),
      );
    };
    stage.caption('?testing=aframe -> getUrlParameter("testing")');
    const visit = (query: string): void => {
      // Pretend the page was opened with this query string.
      history.replaceState(null, '', query);
      show();
    };
    visit(QUERIES[0]!);
    if (stage.preview) sway(stage);
    cycleValues(stage, 'query string', QUERIES, visit, { ms: 1800 });
  },
});
