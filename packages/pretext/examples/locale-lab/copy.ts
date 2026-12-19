// Locale Lab copy of all six languages, keyed by language code
import { DE, EN, FI } from './copy-a.ts';
import { EL, FR, PL } from './copy-b.ts';
import type { Copy, Lang } from './spec.ts';

export const COPY: Record<Lang, Copy> = { en: EN, de: DE, fi: FI, fr: FR, pl: PL, el: EL };
