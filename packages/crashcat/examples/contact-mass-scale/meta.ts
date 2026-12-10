// crashcat example: Mass Scaling a Contact
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mass Scaling a Contact",
  summary:
    "A ball hits three identical crates; the listener sets invMassScale on the crates' contacts so one behaves ten times heavier and one as if immovable.",
  section: "Listener",
  tags: ["invMassScale1", "invMassScale2"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/constraints/contact-constraints.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
