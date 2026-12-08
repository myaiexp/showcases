// fullcalendar example: JSON Feed in an Envelope
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JSON Feed in an Envelope',
  summary:
    'A URL source fetches JSON, and eventSourceSuccess can unwrap a response that is an object instead of a bare array. The feed here is a blob URL, so everything stays offline; the loading handler reports the fetch.',
  section: 'Event Sources',
  tags: ['events', 'url', 'eventSourceSuccess', 'loading', 'startParam', 'endParam'],
  docs: [
    'pages/fullcalendar-io/docs/events-json-feed-md.md',
    'pages/fullcalendar-io/docs/eventSourceSuccess-md.md',
    'pages/fullcalendar-io/docs/loading-md.md',
    'pages/fullcalendar-io/docs/startParam-md.md',
    'pages/fullcalendar-io/docs/endParam-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
