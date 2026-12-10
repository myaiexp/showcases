// crashcat example: Mass Properties Override
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mass Properties Override",
  summary:
    "Two identical planks get the same off-centre hit; the one created with massPropertiesOverride of a tiny solid box has far less inertia and spins much faster.",
  section: "Rigid Bodies",
  tags: ["massProperties.setMassAndInertiaOfSolidBox", "massPropertiesOverride"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/mass-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
