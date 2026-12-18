// wavesurfer.js: interactive audio waveforms with regions, timeline, spectrogram and more
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'wavesurfer.js',
  npm: 'wavesurfer.js',
  tagline:
    'A BSD-licensed audio waveform player: it decodes audio in the browser and draws it as a waveform or bars you can click, drag and zoom, with plugins for regions, timelines, minimaps, volume envelopes, spectrograms, hover labels and microphone recording.',
  about:
    'WaveSurfer.create({ container, url }) fetches and decodes a clip with Web Audio, draws its peaks on canvases inside a shadow root, and plays it through an <audio> element (or a Web Audio backend) with the cursor and progress colour following playback. Options shape the drawing (bars, gaps, radius, gradients, split channels, custom render functions), methods drive playback and zoom, and events report every step from loading to finishing. Version 8 adds a reactive state of signals and a definePlugin API. Every example in this gallery is built from the wavesurfer.js 8.1.1 README, CHANGELOG and its TSDoc-commented source, which is what wavesurfer.xyz/docs is generated from. The audio is synthesized in code (a drum loop, a melody, spoken-like phrases, a stereo split, sweeps and a little song), so nothing is downloaded, and cards move the cursor without playing sound.',
  category: 'Audio',
  homepage: 'https://wavesurfer.xyz',
  docsUrl: 'https://wavesurfer.xyz/docs/',
  repo: 'https://github.com/katspaugh/wavesurfer.js',
  added: '2026-12-08',
  // The gallery opens on what the library does at full stretch.
  lead: [
    'song-sections',
    'spectrogram-studio',
    'custom-render-neon',
    'dj-deck',
    'multitrack-desk',
    'phrase-finder',
    'gradient-mirror-bars',
  ],
  // Highlights first, then the README's own order: getting started, the API reference (methods,
  // options, events), the plugins as it lists them (Zoom, missing from the list, after Hover),
  // the advanced / reactive API with definePlugin, and CSS styling.
  sections: [
    'Highlights',
    'Getting started',
    'Methods',
    'Options',
    'Events',
    'Regions',
    'Timeline',
    'Minimap',
    'Envelope',
    'Record',
    'Spectrogram',
    'Hover',
    'Zoom',
    'Reactive API',
    'Custom plugins',
    'CSS styling',
  ],
});
