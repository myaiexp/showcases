// NiiVue: WebGL2 viewer for medical images: volumes, meshes, tracts, connectomes and drawings
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'NiiVue',
  npm: '@niivue/niivue',
  tagline:
    'WebGL2 medical image viewer: slices and volume renders of MRI and CT scans, statistical overlays, atlases, surface meshes, tractography, connectomes and drawing tools.',
  about: [
    'NiiVue draws medical images in the browser from one canvas: new Niivue(options), attachToCanvas, then loadVolumes or loadMeshes. It reads NIfTI and a dozen other voxel formats, and as many mesh, overlay and streamline formats.',
    'A scene shows axial, coronal and sagittal slices, a multiplanar grid, a lightbox mosaic or a ray-cast volume render, with clip planes, colormaps (including CT windows and custom ones), statistical thresholds with separate negative maps, label atlases, and image modulation.',
    'Meshes come in three kinds: triangulated surfaces with per-vertex overlay layers, ball-and-stick connectomes and streamline tractograms. A drawing layer supports pens, flood fill, click-to-segment and grow-cut, and several viewers can share one canvas or follow each other.',
    'Every example loads the docs’ own sample scan, the MNI152 brain template, served by this site; statistical maps, atlases, CT phantoms, DTI maps, meshes, tracts and connectomes are generated in code. Nothing is fetched from elsewhere.',
  ].join(' '),
  category: 'Data/Viz',
  homepage: 'https://niivue.com/',
  docsUrl: 'https://niivue.com/docs/',
  repo: 'https://github.com/niivue/niivue',
  added: '2026-12-09',
  // The Highlights open on what NiiVue does best: renders, overlays, meshes, tracts and networks.
  lead: [
    'brain-render',
    'glass-brain',
    'cortex-activation',
    'brain-network',
    'ct-skull',
    'fmri-lightbox',
    'fibre-directions',
    'lobes-in-3d',
  ],
  // Highlights first, then the docs' sidebar order (getting started through manual
  // registration), then chapters of the API reference the guides do not cover.
  sections: [
    'Highlights',
    'Getting Started',
    'Loading',
    'Colormaps',
    'Layouts',
    'Clip Planes',
    'Bounds',
    'Options',
    'Thresholding',
    'Drawing',
    'Syncing',
    'Meshes',
    'Tractography',
    'Connectomes',
    'Atlases',
    'Fonts & Text',
    'Gestures',
    'Events',
    'Plugins',
    'WebGL',
    'Registration',
    'Volume Rendering',
    'Time Series',
    'Image Processing',
    'Documents',
  ],
});
