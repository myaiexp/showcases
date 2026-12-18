// VStory: animated data stories built from VChart, VTable and VRender characters
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'VStory',
  npm: '@visactor/vstory',
  tagline: 'Data storytelling on a canvas: charts, tables and shapes as characters, choreographed in acts and scenes.',
  about:
    'VStory is the VisActor library for narrative visualisation. A story is a JSON DSL with two halves: characters (VChart charts, VTable tables, text, images, shapes, timelines and unit grids, each placed on one canvas) and acts, which split into scenes of timed actions: appear, disappear, style, moveTo, scaleTo, bounce, and chart actions that reach into a chart by selector to grow its bars, update its data or highlight a mark. Story draws the characters and Player plays the timeline. These examples are built from the guide, the API pages and the package source; every story here is drawn at a fixed design size and scaled to fit, and all images are made in code.',
  category: 'Data/Viz',
  homepage: 'https://www.visactor.io/vstory',
  docsUrl: 'https://www.visactor.io/vstory/guide/tutorial_docs/Getting_Started',
  repo: 'https://github.com/VisActor/VStory',
  added: '2026-11-28',
  // The guide's menu order (docs/assets/guide/menu.json): Getting Started and Basic, then the
  // concepts (DSL, character, action, story-player) and Extend. Highlights come first; the
  // character and action chapters are split by character family.
  sections: [
    'Highlights',
    'Basics',
    'Story & Player',
    'Chart characters',
    'Component characters',
    'Table characters',
    'Actions',
    'Chart actions',
    'Extensions',
  ],
});
