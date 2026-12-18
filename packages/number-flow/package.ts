// number-flow: an animated number element that formats with Intl.NumberFormat
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'number-flow',
  npm: 'number-flow',
  tagline:
    'An animated number element: digits spin, symbols fade and the layout slides whenever the value or its Intl.NumberFormat formatting changes.',
  about:
    'number-flow is one custom element, <number-flow>. You set format and locales (any Intl.NumberFormatOptions except scientific and engineering notation), an optional numberPrefix and numberSuffix, then call update(value). Every later update animates: each digit spins to its new value in a direction the trend property decides, symbols such as currency signs, separators and compact suffixes fade in and out, and the whole number slides as its width changes. Three EffectTiming objects tune the motion, digits caps a position for clock-style wrapping, the continuous plugin rolls through the numbers in between, and <number-flow-group> keeps neighbouring flows in step. It is built on the Web Animations API, CSS @property and mod(), and exposes ::part() names for styling. Examples here create every element in their own source; nothing is fetched.',
  category: 'Animation',
  homepage: 'https://number-flow.barvian.me/vanilla',
  docsUrl: 'https://number-flow.barvian.me/vanilla',
  repo: 'https://github.com/barvian/number-flow',
  added: '2026-12-08',
  // The Highlights open on what the element can do in a real interface.
  lead: [
    'market-board',
    'slot-machine',
    'launch-countdown',
    'odometer',
    'pricing-plans',
    'social-stats',
    'scoreboard',
    'speedometer',
  ],
  // Highlights first, then the docs page's own order: basic usage, the properties (format and
  // locales, prefix and suffix, timings, trend, animated and motion preference, digits,
  // plugins), attributes, events, styling, grouping, utilities and limitations.
  sections: [
    'Highlights',
    'Basic usage',
    'Format and locales',
    'Prefix and suffix',
    'Timings',
    'Trend',
    'Animated',
    'Digits',
    'Plugins',
    'Attributes',
    'Events',
    'Styling',
    'Grouping',
    'Utilities',
    'Limitations',
  ],
});
