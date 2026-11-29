// Types for charmingjs 0.1.0 Core: flows, shapes, transforms, scales, renderers
// Charming ships no types: these are written from its src/ and the API pages in docs/. Ambient
// declarations: no top-level imports. The helpers (DOM, Canvas, Path, Pretext, Vector, Noise)
// are declared in charmingjs-helpers.d.ts; the two blocks merge into one module.

declare module 'charmingjs' {
  /** A shape: a built-in (cm.circle, cm.rect, …) or a composite function. */
  export type Shape = (...args: any[]) => void;
  /** A composite shape: appends built-in shapes to `flow`; each value is one entry per datum. */
  export type Composite = (flow: Flow<any>, value: Record<string, any>) => void;

  /** A GLSL function used as an attribute (`cm.glsl\`...\``). */
  export interface GLSL {
    readonly preserve: true;
    readonly strings: TemplateStringsArray;
    readonly params: readonly (number | GLSL)[];
  }
  /** A value a composite shape receives unchanged (`cm.constant(v)`). */
  export interface Constant<V = unknown> {
    readonly constant: true;
    readonly value: V;
  }
  /** A terminal cell: a character with foreground and background colours. */
  export interface Cell {
    ch?: string;
    fg?: string;
    bg?: string | null;
    wide?: boolean;
  }

  /** One attribute option: a constant, an accessor per datum, an array by index, or GLSL. */
  export type Attr<T> =
    | ((d: T, i: number, data: T[]) => any)
    | string
    | number
    | boolean
    | null
    | undefined
    | Cell
    | GLSL
    | Constant
    | readonly unknown[];
  export type Options<T> = Record<string, Attr<T>>;

  export interface ScaleOptions {
    unknown?: unknown;
    interpolate?: (t: number) => unknown;
  }
  export type Scale = (x: any) => any;
  export type ScaleFactory = (domain: any[], range?: any[], options?: any) => Scale;

  export interface AttrScale {
    scale?: ScaleFactory;
    domain?: unknown[];
    range?: unknown[];
    interpolate?: (t: number) => unknown;
    [option: string]: unknown;
  }
  export interface PositionOptions {
    scaleX?: ScaleFactory;
    scaleY?: ScaleFactory;
    domainX?: unknown[];
    domainY?: unknown[];
    padding?: number;
    reverseX?: boolean;
    reverseY?: boolean;
    keysX?: string[];
    keysY?: string[];
  }

  /** A transform: gets the flow, the appended groups' values and its params; returns new values. */
  export type Transform = (flow: Flow<any>, data: { value: Record<string, any[]> }[], ...params: any[]) => any[];
  /** A process: gets the flow, its groups and its params; returns the processed groups. */
  export type Process = (flow: Flow<any>, groups: any[][], ...params: any[]) => any[][];

  export interface Flow<T = unknown> {
    renderer(): Renderer | null;
    renderer(renderer: Renderer): this;
    render(): this;
    data(): T[][];
    data<U>(data: readonly U[]): Flow<U>;
    data<U>(fn: (d: T, i: number, group: T[], flow: Flow<T>) => readonly U[]): Flow<U>;
    datum<U>(datum: U): Flow<U>;
    append(shape: Shape | Composite, options?: Options<T>): Flow<T>;
    process(process: typeof filter, fn: (d: T, i: number, data: T[]) => unknown): Flow<T>;
    process(
      process: typeof each | typeof eachRight,
      fn: (this: Flow<T>, d: T, i: number, data: T[], flow: Flow<T>) => void,
    ): Flow<T>;
    process<U>(process: typeof map, fn: (d: T, i: number, data: T[]) => U): Flow<U>;
    process(process: typeof push, value: T | ((data: T[], i: number, groups: T[][], flow: Flow<T>) => T)): Flow<T>;
    process<D extends Record<string, unknown>>(
      process: typeof derive,
      fields: { [K in keyof D]: D[K] | ((d: T, i: number, data: T[]) => D[K]) },
    ): Flow<T & D>;
    process<U = T>(process: Process, ...params: any[]): Flow<U>;
    transform(transform: typeof mapAttrs, options: Record<string, AttrScale>): Flow<T>;
    transform(transform: typeof mapPosition, options?: PositionOptions): Flow<T>;
    transform(transform: Transform, ...params: any[]): Flow<T>;
    call<P extends any[]>(callback: (flow: this, ...params: P) => void, ...params: P): this;
  }

  export function flow(): Flow<unknown>;

  export const point: Shape;
  export const link: Shape;
  export const line: Shape;
  export const rect: Shape;
  export const circle: Shape;
  export const triangle: Shape;
  export const polygon: Shape;
  export const path: Shape;
  export const text: Shape;
  export const group: Shape;
  export const clear: Shape;
  /** Terminal renderer only. */
  export const figlet: Shape;
  export function constant<V>(value: V): Constant<V>;
  export function glsl(strings: TemplateStringsArray, ...params: (number | GLSL)[]): GLSL;

  // Process and transform functions are passed to flow.process / flow.transform, never called.
  // Each is branded so flow.process/transform overloads can type its callback.
  export const each: Process & { readonly __process: 'each' };
  export const eachRight: Process & { readonly __process: 'eachRight' };
  export const filter: Process & { readonly __process: 'filter' };
  export const map: Process & { readonly __process: 'map' };
  export const push: Process & { readonly __process: 'push' };
  export const derive: Process & { readonly __process: 'derive' };
  export const mapAttrs: Transform & { readonly __transform: 'mapAttrs' };
  export const mapPosition: Transform & { readonly __transform: 'mapPosition' };

  export function scaleLinear(domain: number[], range?: unknown[], options?: ScaleOptions): Scale;
  export function scaleSqrt(domain: number[], range?: unknown[], options?: ScaleOptions): Scale;
  export function scaleLog(domain: number[], range?: unknown[], options?: ScaleOptions): Scale;
  export function scaleOrdinal(domain: unknown[], range: unknown[], options?: { unknown?: unknown }): Scale;

  export interface RendererOptions {
    width?: number;
    height?: number;
    dpi?: number | null;
  }
  export interface CanvasRenderer {
    node(): HTMLCanvasElement;
    readonly _props: { width: number; height: number };
  }
  export interface WebGLRenderer {
    node(): HTMLCanvasElement;
    readonly _gl: WebGLRenderingContext;
    readonly _props: { width: number; height: number };
  }
  export interface TerminalOptions {
    cols?: number;
    rows?: number;
    width?: number;
    height?: number;
    mode?: 'single' | 'double';
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: string | number;
  }
  export interface TerminalRenderer {
    node(): HTMLCanvasElement;
    /** The grid as text, one line per row. */
    toString(): string;
    textBBox(options: {
      text: string;
      figlet?: boolean;
      fontFamily?: 'standard' | 'ghost';
      textAlign?: 'start' | 'center' | 'end';
      textBaseline?: 'top' | 'middle' | 'bottom';
      x?: number;
      y?: number;
    }): { x: number; y: number; width: number; height: number };
    /** The grid in cells (`width` = cols, `height` = rows) and in pixels. */
    readonly _props: {
      width: number;
      height: number;
      pixelWidth: number;
      pixelHeight: number;
      cellWidth: number;
      cellHeight: number;
    };
    readonly _backend: { free(): void };
  }
  export type Renderer = CanvasRenderer | WebGLRenderer | TerminalRenderer;

  export function canvas(options?: RendererOptions): CanvasRenderer;
  export function webgl(options?: RendererOptions): WebGLRenderer;
  export function terminal(options?: TerminalOptions): TerminalRenderer;
}
