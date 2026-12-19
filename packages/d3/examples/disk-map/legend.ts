// Disk Map: the colour key, one chip per file kind, and the plain-English phrase for each kind
import * as d3 from 'd3';
import { KINDS, KIND_COLORS, type Kind } from './kinds.ts';

export const KIND_PHRASE: Record<Kind, string> = {
  images: 'photos and images',
  video: 'video',
  audio: 'music',
  code: 'code and packages',
  documents: 'documents',
  archives: 'archives and installers',
  'app data': 'app data and caches',
  other: 'unsorted files',
};

export function createLegend(parent: HTMLElement): HTMLElement {
  const root = d3.select(parent).append('ul').attr('class', 'dm-legend').attr('aria-label', 'File kinds');
  const li = root.selectAll('li').data(KINDS).join('li');
  li.append('i').style('background', (k) => KIND_COLORS(k));
  li.append('span').text((k) => k);
  return root.node() as HTMLElement;
}
