// Inter, bundled: the font Charming Pretext measures with by default, loaded before any layout
import '@fontsource-variable/inter';

/** The bundled Inter's family name (fontsource registers the variable font under this name). */
export const INTER = 'Inter Variable';

/**
 * Resolves once Inter can be measured. Pretext measures text with the canvas font, so a layout
 * made before the font loads uses the fallback font's widths and overflows once Inter arrives.
 */
export async function loadInter(): Promise<void> {
  await document.fonts.load(`16px "${INTER}"`);
}
