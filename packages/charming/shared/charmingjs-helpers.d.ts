// Types for charmingjs 0.1.0 helpers: DOM, Canvas, Path, Pretext, Vector and Noise
// Merges with the Core block in charmingjs.d.ts. Ambient declarations: no top-level imports.

declare module 'charmingjs' {
  // ---- Charming DOM ----

  /** Builds HTML from markup; interpolated objects set attributes, bind data, add listeners. */
  export function html(strings: TemplateStringsArray, ...values: any[]): HTMLElement;
  /** Like html, for SVG markup. Returns the root node (a fragment when there are several). */
  export function svg(strings: TemplateStringsArray, ...values: any[]): SVGSVGElement;
  export function attr(node: Element, key: string): any;
  export function attr(node: Element, key: string, value: unknown): void;

  // ---- Charming Canvas ----

  export function context2d(options?: {
    width?: number;
    height?: number;
    dpr?: number;
    container?: string | Element;
  }): CanvasRenderingContext2D;
  export function cssFont(options?: {
    fontStyle?: string;
    fontVariant?: string;
    fontWeight?: string | number;
    fontSize?: number | string;
    fontFamily?: string;
  }): string;
  export function strokeLine(context: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void;
  export function fillCircle(context: CanvasRenderingContext2D, cx: number, cy: number, r: number): void;
  export function strokeCircle(context: CanvasRenderingContext2D, cx: number, cy: number, r: number): void;
  export function fillEllipse(context: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number): void;
  export function strokeEllipse(context: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number): void;

  // ---- Charming Path ----

  export type PathCommand = [string, ...number[]];
  export function pathLine(x1: number, y1: number, x2: number, y2: number): string;
  export function pathCircle(cx: number, cy: number, r: number): string;
  export function pathRect(x: number, y: number, width: number, height: number): string;
  export function pathEllipse(cx: number, cy: number, rx: number, ry: number): string;
  export function pathPolygon(points: readonly (readonly [number, number])[]): string;
  /** A d3-path context that records commands as arrays. */
  export interface PathContext {
    moveTo(x: number, y: number): void;
    lineTo(x: number, y: number): void;
    quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): void;
    bezierCurveTo(cp1x: number, cp1y: number, cp2x: number, cp2y: number, x: number, y: number): void;
    arc(x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean): void;
    arcTo(x1: number, y1: number, x2: number, y2: number, r: number): void;
    rect(x: number, y: number, w: number, h: number): void;
    closePath(): void;
    toArray(): PathCommand[];
  }
  export function pathContext(): PathContext;

  // ---- Charming Pretext ----

  export interface FontOptions {
    fontSize?: number;
    fontFamily?: string;
    fontStyle?: string;
    fontVariant?: string;
    fontWeight?: string | number;
  }
  export interface Prepared extends Required<FontOptions> {
    readonly discretionaryHyphenWidth: number;
  }
  export interface TextFragment {
    text: string;
    width: number;
    x: number;
    y: number;
    /** Degrees. */
    angle: number;
    lineHeight: number;
  }
  export interface TextLayout extends Required<FontOptions> {
    texts: TextFragment[];
    /** The hachure segments the text was laid along. */
    lines: [[number, number], [number, number]][];
    path: string;
  }
  export function prepare(text: string, options?: FontOptions & Record<string, unknown>): Prepared;
  export function layoutTextInPath(
    options: FontOptions & {
      text: string;
      path: string;
      prepared?: Prepared;
      lineHeight?: number;
      angle?: number;
      repeat?: boolean;
    },
  ): TextLayout;
  export function clearPrepareCache(): void;

  // ---- Charming Vector ----

  export interface Vec {
    x: number;
    y: number;
    set(x: Vec | number, y?: number): Vec;
    setX(x: number): Vec;
    setY(y: number): Vec;
    clone(): Vec;
    add(b: Vec): Vec;
    sub(b: Vec): Vec;
    mult(value: number): Vec;
    div(value: number): Vec;
    mag(): number;
    mag(value: number): Vec;
    norm(): Vec;
    clamp(min: number, max?: number): Vec;
    random(): Vec;
    dist(b: Vec): number;
    dist2(b: Vec): number;
    dot(b: Vec): number;
    cross(b: Vec): number;
    angle(): number;
  }
  export function vec(x?: number, y?: number): Vec;
  export function vecFromAngle(angle: number): Vec;
  export function vecRandom(): Vec;
  export function vecAdd(a: Vec, b: Vec): Vec;
  export function vecSub(a: Vec, b: Vec): Vec;
  export function vecMult(a: Vec, value: number): Vec;
  export function vecDiv(a: Vec, value: number): Vec;
  export function vecMag(a: Vec): number;
  export function vecMag(a: Vec, value: number): Vec;
  export function vecNorm(a: Vec): Vec;
  export function vecClamp(a: Vec, min: number, max?: number): Vec;
  export function vecDist(a: Vec, b: Vec): number;
  export function vecDist2(a: Vec, b: Vec): number;
  export function vecDot(a: Vec, b: Vec): number;
  export function vecCross(a: Vec, b: Vec): number;
  export function vecAngle(a: Vec): number;

  // ---- Charming Noise ----

  export function noise(
    lo?: number,
    hi?: number,
    options?: { octaves?: number; falloff?: number; seed?: number },
  ): (x?: number, y?: number, z?: number) => number;
}
