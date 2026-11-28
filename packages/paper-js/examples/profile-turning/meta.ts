// paper-js example: Stroke profile: turning pen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stroke profile: turning pen",
  summary:
    "Angles are not wrapped: a profile running from 0 to 720 degrees turns the flat pen twice along the stroke, twisting a ribbon.",
  section: "Stroke profiles",
  tags: ['strokeProfile','angle','aspect'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: ['repo/content/08-Reference/StrokeProfileStop/class.txt','repo/content/08-Reference/Path/class.txt'],
  provenance: 'pure',
  added: '2026-11-28',
});
