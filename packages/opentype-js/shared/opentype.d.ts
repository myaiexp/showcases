// Types for opentype.js 2.0.0, which ships none (from its README and src/)
// helm-large-file-ok: one module's declarations; splitting them would scatter one API surface.
declare module 'opentype.js' {
  /** A path command, in font units (glyph.path) or pixels (getPath results). */
  export type PathCommand =
    | { type: 'M'; x: number; y: number }
    | { type: 'L'; x: number; y: number }
    | { type: 'C'; x1: number; y1: number; x2: number; y2: number; x: number; y: number }
    | { type: 'Q'; x1: number; y1: number; x: number; y: number }
    | { type: 'Z' };

  export type ColorFormat = 'rgb' | 'rgba' | 'hex' | 'hexa' | 'hsl' | 'hsla' | 'bgra' | 'raw';

  /** README § Font.getPath options, plus the ones src/font.mjs and src/glyph.mjs read. */
  export interface GlyphRenderOptions {
    script?: string;
    language?: string;
    kerning?: boolean;
    features?: Record<string, boolean>;
    hinting?: boolean;
    colorFormat?: ColorFormat;
    fill?: string;
    usePalette?: number;
    drawLayers?: boolean;
    drawSVG?: boolean;
    /** Axis tag to value, for variable fonts. */
    variation?: Record<string, number>;
    /** Extra space after each glyph, in ems. */
    letterSpacing?: number;
    /** Extra space after each glyph, in thousandths of an em. */
    tracking?: number;
    /** Glyph.getPath: scale factors from font units, overriding fontSize. */
    xScale?: number;
    yScale?: number;
  }

  export interface PathDataOptions {
    decimalPlaces?: number;
    optimize?: boolean;
    flipY?: boolean;
    flipYBase?: number;
  }

  export interface FromSVGOptions extends PathDataOptions {
    scale?: number;
    x?: number;
    y?: number;
  }

  export class BoundingBox {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    constructor();
    isEmpty(): boolean;
    addPoint(x: number, y: number): void;
    addX(x: number): void;
    addY(y: number): void;
    addBezier(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x: number, y: number): void;
    addQuad(x0: number, y0: number, x1: number, y1: number, x: number, y: number): void;
  }

  export class Path {
    commands: PathCommand[];
    fill: string | null;
    stroke: string | null;
    strokeWidth: number;
    unitsPerEm?: number;
    constructor();
    static fromSVG(pathData: string | SVGPathElement, options?: FromSVGOptions): Path;
    fromSVG(pathData: string | SVGPathElement, options?: FromSVGOptions): Path;
    moveTo(x: number, y: number): void;
    lineTo(x: number, y: number): void;
    curveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number): void;
    bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number): void;
    quadTo(x1: number, y1: number, x: number, y: number): void;
    quadraticCurveTo(x1: number, y1: number, x: number, y: number): void;
    close(): void;
    closePath(): void;
    extend(pathOrCommands: Path | PathCommand[] | BoundingBox): void;
    getBoundingBox(): BoundingBox;
    draw(ctx: CanvasRenderingContext2D): void;
    toPathData(options?: PathDataOptions | number): string;
    toSVG(options?: PathDataOptions | number, pathData?: string): string;
    toDOMElement(options?: PathDataOptions | number, pathData?: string): SVGPathElement;
  }

  /** A TrueType outline point (glyph.points, getContours). */
  export interface GlyphPoint {
    x: number;
    y: number;
    onCurve: boolean;
    lastPointOfContour?: boolean;
  }

  export interface GlyphOptions {
    name?: string;
    unicode?: number;
    unicodes?: number[];
    index?: number;
    advanceWidth?: number;
    leftSideBearing?: number;
    xMin?: number;
    yMin?: number;
    xMax?: number;
    yMax?: number;
    path?: Path;
  }

  export interface GlyphMetrics {
    xMin: number;
    yMin: number;
    xMax: number;
    yMax: number;
    leftSideBearing: number;
    rightSideBearing: number;
  }

  export interface ColorLayer {
    glyph: Glyph;
    paletteIndex: number;
  }

  export type LayerInput = { glyph: Glyph; paletteIndex: number } | { glyphID: number; paletteIndex: number };

  export class Glyph {
    index: number;
    name: string | null;
    unicode: number | undefined;
    unicodes: number[];
    advanceWidth: number;
    leftSideBearing: number;
    xMin?: number;
    yMin?: number;
    xMax?: number;
    yMax?: number;
    path: Path;
    points?: GlyphPoint[];
    isComposite?: boolean;
    components?: { glyphIndex: number; dx: number; dy: number }[];
    constructor(options: GlyphOptions);
    addUnicode(unicode: number): void;
    getBoundingBox(): BoundingBox;
    getPath(x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions, font?: Font): Path;
    getContours(transformedPoints?: GlyphPoint[] | null): GlyphPoint[][];
    getMetrics(): GlyphMetrics;
    getLayers(font: Font): ColorLayer[] | undefined;
    getSvgImage(font: Font): SVGImage | undefined;
    draw(ctx: CanvasRenderingContext2D, x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions, font?: Font): void;
    drawPoints(ctx: CanvasRenderingContext2D, x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions, font?: Font): void;
    drawMetrics(ctx: CanvasRenderingContext2D, x?: number, y?: number, fontSize?: number): void;
    toPathData(options?: PathDataOptions, font?: Font): string;
    toSVG(options?: PathDataOptions, font?: Font): string;
    toDOMElement(options?: PathDataOptions, font?: Font): SVGPathElement;
    fromSVG(pathData: string | SVGPathElement, options?: FromSVGOptions): Path;
  }

  export interface SVGImage {
    leftSideBearing: number;
    baseline: number;
    image: HTMLImageElement;
  }

  export interface GlyphSet {
    length: number;
    /** Index to Glyph, or to its loader function until first `get` (always, in lowMemory mode). */
    glyphs: Record<number, Glyph | (() => Glyph)>;
    get(index: number): Glyph;
  }

  /** One localized string per language code: `{ en: 'Roboto' }`. */
  export type LocalizedName = Record<string, string>;

  export interface FontNames {
    unicode?: Record<string, LocalizedName>;
    macintosh?: Record<string, LocalizedName>;
    windows?: Record<string, LocalizedName>;
  }

  export interface FontOptions {
    familyName: string;
    styleName: string;
    unitsPerEm: number;
    ascender: number;
    descender: number;
    glyphs: Glyph[];
    fullName?: string;
    postScriptName?: string;
    designer?: string;
    designerURL?: string;
    manufacturer?: string;
    manufacturerURL?: string;
    license?: string;
    licenseURL?: string;
    version?: string;
    description?: string;
    copyright?: string;
    trademark?: string;
    createdTimestamp?: number;
    weightClass?: number;
    widthClass?: number;
    italicAngle?: number;
    fsSelection?: number;
    panose?: number[];
    tables?: Record<string, unknown>;
  }

  export interface VariationAxis {
    tag: string;
    minValue: number;
    defaultValue: number;
    maxValue: number;
    name: LocalizedName;
  }

  export interface VariationInstance {
    name: LocalizedName;
    coordinates: Record<string, number>;
  }

  export interface VariationProcessor {
    /** One normalized value (-1…1) per axis in fvar order: an array, not the object the README says. */
    getNormalizedCoords(coords?: Record<string, number>): number[];
    getTransform(glyph: Glyph | number, coords?: Record<string, number>): Glyph;
    getBlendVector(): number[];
  }

  export interface VariationManager {
    process: VariationProcessor;
    activateDefaultVariation(): void;
    getDefaultCoordinates(): Record<string, number>;
    getDefaultInstanceIndex(): number;
    getTransform(glyph: Glyph | number, coords?: Record<string, number>): Glyph;
    getInstanceIndex(coordinates: Record<string, number>): number;
    getInstance(index: number): VariationInstance | null;
    set(instanceIdOrObject: number | Record<string, number>): void;
    get(): Record<string, number>;
    fvar(): { axes: VariationAxis[]; instances: VariationInstance[] } | undefined;
  }

  export interface PaletteManager {
    cpal(): { numPaletteEntries: number; colorRecords: number[]; colorRecordIndices: number[] } | false;
    getAll(colorFormat?: ColorFormat): string[][];
    get(paletteIndex: number, colorFormat?: ColorFormat): string[];
    getColor(index: number, paletteIndex?: number, colorFormat?: ColorFormat): string;
    setColor(index: number, colors: string | number | (string | number)[], paletteIndex?: number): void;
    add(colors?: string[]): number;
    delete(paletteIndex: number): void;
    deleteColor(colorIndex: number, replacementIndex: number): void;
    ensureCPAL(colors?: string[]): boolean;
    extend(num: number): void;
    fillPalette(palette: number | (string | number)[], colors?: (string | number)[], colorCount?: number): number[];
    toCPALcolor(color: string): number;
  }

  export interface LayerManager {
    get(glyphIndex: number): ColorLayer[] | undefined;
    add(glyphIndex: number, layers: LayerInput | LayerInput[], position?: number): void;
    remove(glyphIndex: number, start: number, end?: number): void;
    setPaletteIndex(glyphIndex: number, layerIndex: number, paletteIndex: number): void;
    ensureCOLR(): void;
  }

  /** A substitution as Substitution.get* returns and add* takes: glyph ids. */
  export interface SubstitutionRecord {
    sub: number | number[];
    by: number | number[];
  }

  export interface Substitution {
    getFeature(feature: string, script?: string, language?: string): SubstitutionRecord[] | undefined;
    getSingle(feature: string, script?: string, language?: string): SubstitutionRecord[];
    getMultiple(feature: string, script?: string, language?: string): SubstitutionRecord[];
    getAlternates(feature: string, script?: string, language?: string): SubstitutionRecord[];
    getLigatures(feature: string, script?: string, language?: string): SubstitutionRecord[];
    add(feature: string, sub: SubstitutionRecord, script?: string, language?: string): void;
    addSingle(feature: string, sub: SubstitutionRecord, script?: string, language?: string): void;
    addMultiple(feature: string, sub: SubstitutionRecord, script?: string, language?: string): void;
    addAlternate(feature: string, sub: SubstitutionRecord, script?: string, language?: string): void;
    addLigature(feature: string, ligature: SubstitutionRecord, script?: string, language?: string): void;
  }

  export interface Position {
    defaultKerningTables: unknown[] | undefined;
    getDefaultScriptName(): string;
    getKerningTables(script?: string, language?: string): unknown[] | undefined;
    getKerningValue(kerningLookups: unknown[], leftIndex: number, rightIndex: number): number;
  }

  export interface SVGImageManager {
    get(glyphIndex: number): SVGImage | undefined;
    getAsync(glyphIndex: number): Promise<SVGImage> | undefined;
  }

  export class Font {
    names: FontNames;
    unitsPerEm: number;
    ascender: number;
    descender: number;
    numGlyphs: number;
    outlinesFormat: 'truetype' | 'cff' | 'cff2';
    glyphs: GlyphSet;
    /** Parsed tables by tag (`os2`, `head`, `name`, `fvar`, `gsub` …). */
    tables: Record<string, any>;
    kerningPairs: Record<string, number>;
    position: Position;
    substitution: Substitution;
    palettes: PaletteManager;
    layers: LayerManager;
    svgImages: SVGImageManager;
    variation?: VariationManager;
    hinting: unknown;
    /** Lookup maps on the Font prototype (src/font.mjs): name to number. */
    usWeightClasses: Record<string, number>;
    usWidthClasses: Record<string, number>;
    fsSelectionValues: Record<string, number>;
    macStyleValues: Record<string, number>;
    /** Shared with every Font through the prototype: replace it, never write into it. */
    defaultRenderOptions: GlyphRenderOptions;
    constructor(options: FontOptions);
    hasChar(c: string): boolean;
    charToGlyphIndex(c: string): number;
    charToGlyph(c: string): Glyph;
    stringToGlyphIndexes(s: string, options?: GlyphRenderOptions): number[];
    stringToGlyphs(s: string, options?: GlyphRenderOptions): Glyph[];
    nameToGlyphIndex(name: string): number;
    nameToGlyph(name: string): Glyph;
    glyphIndexToName(gid: number): string;
    getKerningValue(leftGlyph: Glyph | number, rightGlyph: Glyph | number): number;
    forEachGlyph(
      text: string,
      x: number | undefined,
      y: number | undefined,
      fontSize: number | undefined,
      options: GlyphRenderOptions | undefined,
      callback: (glyph: Glyph, x: number, y: number, fontSize: number, options: GlyphRenderOptions) => void,
    ): number;
    getPath(text: string, x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions): Path;
    getPaths(text: string, x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions): Path[];
    getAdvanceWidth(text: string, fontSize?: number, options?: GlyphRenderOptions): number;
    draw(ctx: CanvasRenderingContext2D, text: string, x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions): void;
    drawPoints(ctx: CanvasRenderingContext2D, text: string, x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions): void;
    drawMetrics(ctx: CanvasRenderingContext2D, text: string, x?: number, y?: number, fontSize?: number, options?: GlyphRenderOptions): void;
    getEnglishName(name: string): string | undefined;
    validate(): void;
    toTables(): unknown;
    toArrayBuffer(): ArrayBuffer;
    download(fileName?: string): void;
  }

  export interface ParseOptions {
    lowMemory?: boolean;
  }

  export function parse(buffer: ArrayBuffer, options?: ParseOptions): Font;
  /** Deprecated in 2.0: only logs an error. Use fetch + parse. */
  export function load(): void;
}
