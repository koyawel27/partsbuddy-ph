<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

# Partrove Agent Guide

Partrove is a real product under active development that helps motorcycle and car owners find parts at physical shops nearby. It is **not a capstone, school project, throwaway prototype, or an MVP that should stop once the core flow works**.

## Read Before Significant Work

Read these files before architecture changes, audits, redesigns, or roadmap decisions:

1. `docs/PRODUCT.md`
2. `docs/ROADMAP.md`
3. `docs/PRODUCTION_READINESS.md`
4. `docs/DESIGN_SYSTEM.md` (before any UI work)

Claude/Opus sessions should also read `CLAUDE.md`.

## Product Guardrails

- Product name: **Partrove** (earlier PartsPH, then Meron; Meron is preserved at the Git tags `checkpoint/meron-pwa-working` and `checkpoint/pre-partrove-rebrand`). The brand identity is the approved Round 3 Bolt Pin symbol with the Round 8 machined wordmark in the Zinc Signal colours, Primary Black `#1E1F22` and Signal Yellow `#F4B400` (`docs/DESIGN_SYSTEM.md` §2a, `src/components/brand/Partrove.tsx`). Never redraw the symbol, retype the wordmark in a font, or add yellow outside its three approved places. Internal identifiers keep the PartsPH name on purpose: the repository, the package name, `localStorage` keys such as `partsph:owner-sidebar-collapsed`, and the Google Maps Map ID `partsph_map`. Do not rename them casually.
- Product scope: motorcycle and car parts, and nearby physical-shop inventory discovery. No country restriction, but no localization framework either; PHP is the demonstration currency (`docs/PRODUCT.md` §5).
- The Customer (formerly called "Rider" in the UI) is stored internally as role `customer`. Do not casually rename it. Internal identifiers containing "rider" (CSS utilities, `src/lib/rider-paths.ts`, migration names) are intentionally unchanged.
- Shop Owners manage shop identity, location, inventory, stock, photos, and seller-facing analytics.
- Current v1 direction is discovery/contact-first, not automatically a full checkout/logistics marketplace.
- Do not create fake capabilities. A visible UI control must correspond to real supported behavior.
- Current Premium/Boost concepts are not production billing until the roadmap's payment requirements are implemented.
- "Verified" must eventually correspond to a real verification policy/workflow, not a decorative badge.

## UI/UX Guardrails

- Mobile and desktop are both first-class.
- Desktop layouts should use available space intentionally rather than stretching mobile cards.
- Preserve working user journeys during visual polish.
- Avoid duplicate navigation/search/actions.
- Keep product/contact information connected and easy to scan.
- Category controls should behave as filters unless product direction explicitly changes.
- Do not add fields/features solely because a reference design contains them.
- Independent UI/UX audits should distinguish structural issues from polish.

## Engineering Guardrails

- Package manager: **Bun**.
- Do not use `npm install` in this repository.
- Main stack: React 19, TypeScript, TanStack Start/Router/Query, Vite, Tailwind CSS, Supabase/Lovable Cloud, Google Maps.
- Database changes belong in `supabase/migrations/`.
- Review RLS/ownership implications for every data-model/security change.
- Private image buckets use signed URL helpers.
- `src/routeTree.gen.ts` is generated. Restore generator/line-ending noise when no route change was intended.
- Google OAuth uses Lovable's hosted flow and should be production-tested on the published deployment.
- Existing account roles must never be overwritten casually during login/OAuth flows.
- Avoid exposing secrets, private storage URLs, or sensitive user data in logs.

## Git / Lovable Guardrails

- Do not rewrite pushed history.
- Prefer normal forward commits.
- Keep commits buildable because pushed commits synchronize with Lovable.
- Review generated files before committing.
- Do not overwrite newer local/Lovable work without reconciling it first.

## Documentation Rule

When work changes any of these, update documentation in the same workstream:

- product scope,
- role semantics,
- monetization,
- verification/moderation,
- release requirements,
- architecture constraints,
- or roadmap phase/status.

The goal is that another capable agent can audit the repository without relying on hidden conversation history.
