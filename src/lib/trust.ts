/**
 * Trust signals shown to Riders and on public pages.
 *
 * The Verified badge stays hidden until a written verification policy exists (what it
 * means, who grants it, the evidence, re-review and revocation; docs/ROADMAP.md 3.3).
 * Only the badge is withheld: the `shops.is_verified` column and the database rules that
 * protect it are unchanged, so turning this on later needs no data work.
 */
export const SHOW_VERIFIED_BADGE: boolean = false;
