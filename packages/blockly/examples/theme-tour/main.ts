// Theme Tour: one program recoloured live by stock, plugin and custom themes
import * as Blockly from 'blockly';
import DarkTheme from '@blockly/theme-dark';
import DeuteranopiaTheme from '@blockly/theme-deuteranopia';
import HighContrastTheme from '@blockly/theme-highcontrast';
import ModernTheme from '@blockly/theme-modern';
import TritanopiaTheme from '@blockly/theme-tritanopia';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program, toolbox } from './program.ts';

// A custom theme: dark components, neon block styles, a rounded font and hats on start blocks.
// defineTheme registers its name page-wide, so it is defined once, at module level.
const Neon = Blockly.Theme.defineTheme('theme_tour_neon', {
  name: 'theme_tour_neon',
  base: Blockly.Themes.Classic,
  blockStyles: {
    logic_blocks: { colourPrimary: '#ff3d9a', colourSecondary: '#ff8cc4', colourTertiary: '#a3005a' },
    loop_blocks: { colourPrimary: '#00d4a8', colourSecondary: '#7debd3', colourTertiary: '#007a60' },
    math_blocks: { colourPrimary: '#5b6cff', colourSecondary: '#a1aaff', colourTertiary: '#2b37a8' },
    text_blocks: { colourPrimary: '#ffb020', colourSecondary: '#ffd27a', colourTertiary: '#a36a00' },
    list_blocks: { colourPrimary: '#a855f7', colourSecondary: '#d1a6fb', colourTertiary: '#6b21a8' },
    variable_blocks: { colourPrimary: '#ef4444', colourSecondary: '#f8a0a0', colourTertiary: '#991b1b' },
  },
  categoryStyles: {
    logic_category: { colour: '#ff3d9a' },
    loop_category: { colour: '#00d4a8' },
    math_category: { colour: '#5b6cff' },
    text_category: { colour: '#ffb020' },
    list_category: { colour: '#a855f7' },
    variable_category: { colour: '#ef4444' },
  },
  componentStyles: {
    workspaceBackgroundColour: '#0d0221',
    toolboxBackgroundColour: '#1a0638',
    toolboxForegroundColour: '#f5e9ff',
    flyoutBackgroundColour: '#24094a',
    flyoutForegroundColour: '#f5e9ff',
    flyoutOpacity: 0.95,
    scrollbarColour: '#ff3d9a',
    insertionMarkerColour: '#ffffff',
    insertionMarkerOpacity: 0.4,
  },
  fontStyle: { family: 'Georgia, serif', weight: 'bold', size: 12 },
  startHats: true,
});

const THEMES: [string, Blockly.Theme][] = [
  ['Classic (built in)', Blockly.Themes.Classic],
  ['Modern', ModernTheme],
  ['Dark', DarkTheme],
  ['High contrast', HighContrastTheme],
  ['Deuteranopia', DeuteranopiaTheme],
  ['Tritanopia', TritanopiaTheme],
  ['Neon (custom)', Neon],
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 540, hint: 'Pick a theme: the blocks, toolbox and workspace recolour without reloading.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      theme: Blockly.Themes.Classic,
      toolbox,
      zoom: { startScale: 0.9 },
      trashcan: true,
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  // setTheme restyles every block, the toolbox and the workspace in place.
  const show = ([name, theme]: [string, Blockly.Theme]) => {
    workspace.setTheme(theme);
    stage.say(name);
  };
  show(THEMES[0]!);

  if (stage.preview) {
    stage.every(2200, (i) => show(THEMES[(i + 1) % THEMES.length]!));
  } else {
    stage.select('Theme', {
      options: THEMES.map(([label], i) => ({ label, value: i })),
      value: 0,
      onChange: (i) => show(THEMES[i]!),
    });
    // The theme's name is also a class on the injection div, for CSS the theme cannot reach.
    stage.button('Log theme class', {
      onClick: () => stage.log(`injection div: ${workspace.getInjectionDiv().className}`),
    });
  }

  return stage.dispose;
}
