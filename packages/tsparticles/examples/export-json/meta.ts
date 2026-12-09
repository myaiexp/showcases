// tsparticles example: Export the options as JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Export the options as JSON",
  summary:
    "The JSON export plugin gives the container's current options as a JSON file, ready to load again.",
  section: "Plugins",
  tags: ["container.export", "export json"],
  docs: ["repo/markdown/Options/Plugins/Exports.md", "repo/plugins/exports/json/README.md"],
  provenance: 'pure',
  added: '2026-12-09',
});
