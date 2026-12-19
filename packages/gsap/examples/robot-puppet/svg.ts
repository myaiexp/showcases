// Robot Puppet: a tiny SVG element factory and the pivot points the rig turns about
const NS = 'http://www.w3.org/2000/svg';

export function sv<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent?.append(e);
  return e;
}

/** Pivots in the robot's SVG coordinates: every group is drawn in place, so svgOrigin reads them directly. */
export const PIVOT = {
  feet: '200 392',
  hip: '200 324',
  neck: '200 206',
  antenna: '200 82',
  tip: '200 40',
  chest: '200 262',
  shoulderL: '140 236',
  shoulderR: '260 236',
  elbowL: '140 276',
  elbowR: '260 276',
  hipL: '172 318',
  hipR: '228 318',
  eyeL: '176 132',
  eyeR: '224 132',
  shadow: '200 394',
  thought: '100 80',
} as const;
