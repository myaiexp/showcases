// crashcat example: One-Way Platform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "One-Way Platform",
  summary:
    "Balls fired up from the floor pass through a platform and land on it from above, because onContactValidate rejects contacts while the ball is rising.",
  section: "Listener",
  tags: ["onContactValidate", "ContactValidateResult.REJECT_CONTACT"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
