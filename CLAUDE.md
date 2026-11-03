# Claude / Opus Project Context

Before planning, auditing, redesigning, or editing Partrove, read:

1. `AGENTS.md`
2. `docs/PRODUCT.md`
3. `docs/ROADMAP.md`
4. `docs/PRODUCTION_READINESS.md`
5. `docs/DESIGN_SYSTEM.md` (before any UI work)

Partrove (formerly Meron) is a real product under active development. It is **not** a capstone and should not be evaluated as a throwaway MVP.

For UI/UX review:

- Audit both desktop and mobile.
- Preserve working behavior unless a change is explicitly justified.
- Do not invent fake data, buttons, filters, badges, metrics, or backend capabilities.
- Prioritize hierarchy, usability, consistency, responsive behavior, accessibility, and product clarity.
- Avoid large visual rewrites simply to make the interface look different.
- Treat the current product loops and scope in `docs/PRODUCT.md` as the baseline.
- Report structural/product issues separately from visual polish.
- If proposing a new feature, place it in the roadmap and explain the backend/security/operational impact.

For implementation:

- Use Bun, not npm, for this repository.
- Preserve the internal Customer role identifier `customer` (the UI called this user "Rider" before the Partrove rebrand).
- Treat `src/routeTree.gen.ts` as generated.
- Track database/security changes through migrations.
- Google OAuth should be tested on the published Lovable environment, not "fixed" merely because localhost cannot complete the hosted OAuth route.
- Do not rewrite already-pushed Git history because the repository is connected to Lovable.

When a major decision changes, update the relevant documentation so the next agent receives the new source of truth.
