// Blockly: visual programming editors built from drag-and-drop code blocks
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Blockly',
  npm: 'blockly',
  tagline:
    'Drag-and-drop code blocks for your own visual programming editor: toolboxes, custom blocks and fields, renderers, themes, and code in five languages.',
  about:
    'Blockly draws a block-based programming editor into a div with one Blockly.inject call. Users snap blocks together from a toolbox; your app turns the blocks into JavaScript, Python, Lua, Dart or PHP (or a language of your own) and runs the result. Blocks are defined in JSON or JavaScript from fields, inputs and connections, with mutators that change their shape, typed connection checks, procedures and variables, and three stock renderers (geras, thrasos and the Scratch-like zelos) plus your own. Workspaces save and load as JSON, fire events for every change, and come with themes, context menus, keyboard navigation and screen-reader support. The Raspberry Pi Foundation maintains it, and the @blockly plugins (extra fields, themes, a minimap, a backpack, workspace search) are published from the same repo; several are used here. Generated JavaScript runs in JS-Interpreter, the sandbox the docs recommend. Nothing is fetched: Blockly’s sprites and sounds are served by the gallery.',
  category: 'Interaction',
  homepage: 'https://blockly.com',
  docsUrl: 'https://docs.blockly.com',
  repo: 'https://github.com/RaspberryPiFoundation/blockly',
  added: '2026-12-09',
  // The Highlights open on what Blockly does in real products.
  lead: ['code-studio', 'turtle-spirals', 'robot-maze', 'smart-home', 'sprite-studio', 'theme-tour', 'renderer-tour', 'large-workspace'],
  // Highlights first, then the docs' order (packages/docs/docs/guides): Get started, Configure,
  // Create custom blocks, App integration, then the @blockly plugins.
  sections: [
    'Highlights',
    'Get Started',
    'Workspace',
    'Toolbox',
    'Appearance',
    'Comments',
    'Events',
    'Serialization',
    'Context Menus',
    'Copy & Paste',
    'Keyboard & Focus',
    'Dragging',
    'Translations',
    'Block Definitions',
    'Fields',
    'Custom Fields',
    'Icons',
    'Connections',
    'Mutators',
    'Variables',
    'Procedures',
    'Renderers',
    'Code Generation',
    'Running Code',
    'Accessibility',
    'Field Plugins',
    'Block Plugins',
    'Workspace Plugins',
    'Toolbox Plugins',
    'Theme Plugins',
  ],
});
