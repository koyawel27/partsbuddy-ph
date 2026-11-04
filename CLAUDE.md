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

## Current visual task — 2026-11-04

Use `docs/design/CLAUDE_CONTRAST_POLISH_BRIEF.md` for the owner's mobile and
desktop colour/contrast follow-up. Reduce uninterrupted white areas while
preserving the accepted identity and working journeys. Changes to explicit
brand/surface rules must be presented as design decisions, not assumed approved.
Final Lovable source sync and disconnection are deferred until the owner says
cleanup and polish are complete.

Status (2026-11-04): the owner approved D1–D3: Workshop canvas, black mobile
Discover band and yellow Customer active-tab pill. All are implemented locally
and uncommitted (`docs/DESIGN_SYSTEM.md` §16h). Publication of this visual pass
and final Lovable sync/disconnection remain deferred.

Combined local verification passed: native build, type checking, focused lint,
16 existing tests, mobile/tablet/desktop rendering, tab selection, search focus
and browser theme restoration. Browser checks used isolated sample data;
real-device/installed-app acceptance remains open. See §16h for evidence/limits.

The owner subsequently judged the completed visual direction a pass (2026-11-04).
Keep it as the accepted baseline; prioritize real-phone checks and demo-photo
cleanup. Final sync/disconnection still requires the owner's readiness decision.

Owner follow-up (2026-11-04): they tested the current result and found it fine
for now. Their manual check is accepted; next is demo-photo cleanup. Specific
device/browser/installed-PWA coverage was not supplied. Preserve the accepted UI.

Cleanup follow-up (2026-11-04): the owner accepted current visual/photo
presentation and authorized the housekeeping review fixes. Lint/format ignores
now protect build/cache/recovery/archived branding files; the repo has an LF
text policy (Windows batch files keep CRLF). Flagged formatting was corrected
with equivalent compiled JavaScript structure. Whole-project lint passes with
zero errors and nine existing Fast Refresh warnings; type checking, the native
build and all 16 existing tests pass. Generated route tree is unchanged.
The restore/readiness/hosting notes now distinguish local visual acceptance
from the earlier published artifact. The owner's repository-settings screenshot
confirms Lovable selects `feat/meron-brand-integration` and reports it in sync
with GitHub. This does not include uncommitted local Partrove changes. Injected
hosting overrides remain unverified; source `.env` still targets the old backend.
No credential values were recorded or commit/push/deployment/disconnection performed.
Final sync preparation now separates source preservation from keeping Lovable
hosting operational: `.env.local` is ignored, so a push alone does not establish
working Auth/Maps there. See the final source-sync preparation in the migration
report. A forward update to the currently connected branch is possible based on
the fresh remote/ancestry check, but commit/push still require explicit approval.

For implementation:

Local checkpoint authorization (2026-11-05): the owner approved a local commit
of the reviewed migration, accepted D1–D3 visuals, housekeeping and documentation.
This scope supersedes the earlier request to leave those changes uncommitted.
The checkpoint commit is titled "Checkpoint owned Partrove runtime, contrast
polish, and cleanup". Push, Lovable sync, publication and disconnection remain
deferred; this local checkpoint does not establish hosted acceptance of the
visual pass or authorize changes to either backend.

- Use Bun, not npm, for this repository.
- Preserve the internal Customer role identifier `customer` (the UI called this user "Rider" before the Partrove rebrand).
- Treat `src/routeTree.gen.ts` as generated.
- Track database/security changes through migrations.
- Default `bun run dev` / `bun run build` use owned Supabase and native tooling. Google OAuth returns directly through Supabase to `/auth` on the current origin. Fresh localhost and cleaned Vercel build sign-in were verified on 2026-11-04; do not reintroduce Lovable OAuth or preview-session dependencies. See the latest dated sections of `docs/LOVABLE_MIGRATION_READINESS.md` for evidence and remaining limits.
- Do not rewrite already-pushed Git history because the repository is connected to Lovable.

When a major decision changes, update the relevant documentation so the next agent receives the new source of truth.
