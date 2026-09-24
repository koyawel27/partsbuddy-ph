# PartsPH identity inspection and smallest safe repair plan

## Evidence gathered

No code, authentication settings, credentials, redirects, broker registration, or project configuration were changed.

### Current names and identities

| Identity surface | Current value | Evidence |
|---|---|---|
| Published Lovable project/site slug | `partsph` | Current published URL is `https://partsph.lovable.app`. |
| Lovable project display name | Not exposed by the available read-only project metadata/API | The URL confirms the slug, but it does not prove the builder’s editable project title. No unsupported value is inferred. |
| `.lovable/project.json` | No name or display-name field | It contains only `schemaVersion`, template, and template revision. |
| Application/PWA name | `PartsPH` | `public/manifest.webmanifest` has both `name` and `short_name` set to `PartsPH`. |
| Browser/social/app metadata | `PartsPH` | Root and leaf metadata use `PartsPH`; the root Apple web-app title is also `PartsPH`. |
| Package name | `tanstack_start_ts` | `package.json`; this internal package label is not presented to Google sign-in users. |
| In-app Google provider label | `Continue with Google` | `src/routes/auth.tsx`; no custom provider branding or `MotoParts Hub` string is supplied. |
| OAuth provider key | `google` | `src/routes/auth.tsx` calls `signInWithOAuth("google", ...)`. |
| OAuth integration | Lovable hosted broker | `createLovableAuth()` uses the default `/~oauth/initiate`; the live route redirects to `oauth.lovable.app/initiate`. |
| Lovable broker application identity | `lovp_2pvb95j81h83dtygk1yvdngzkm` | Previously verified live for this same project during the Google OAuth investigation. |
| Lovable broker display name | `MotoParts Hub` | The observed Lovable permission screen is attached to that broker identity; the app sends no display-name parameter. |
| Google OAuth consent-screen app name | Not readable from this project’s files or exposed read-only configuration | The project uses user-supplied Google credentials, but neither credential values nor the Google consent-screen branding are exposed here. This name may affect Google-hosted consent screens, but it is distinct from the quoted Lovable permission screen. |
| Lovable Cloud backend identity | Current PartsPH backend, managed by Lovable Cloud | The live project inspection confirms the backend is healthy and attached to this project. No user-facing display-name field is exposed. |

### Live flow evidence

A read-only probe of `https://partsph.lovable.app/~oauth/initiate` produced this chain:

```text
partsph.lovable.app/~oauth/initiate
  → oauth.lovable.app/initiate
  → accounts.google.com/o/oauth2/v2/auth
```

The request uses the stored Google client, sends `redirect_uri=https://partsph.lovable.app/~oauth/callback`, and requests `openid email profile`. The installed Lovable sign-in library contributes no project name: it sends only provider, redirect URI, state, and the supplied Google prompt.

A repository-wide search found no `MotoParts Hub`, `MotoParts`, or equivalent stale label. All user-facing application branding found in the project is `PartsPH`.

## Finding

The exact quoted text **“Grant permission to MotoParts Hub”** is controlled by the **display name of the existing Lovable OAuth broker application identity**, not by the PartsPH page title, PWA manifest, package name, role logic, backend profile, or the `signInWithOAuth()` call.

The identity is the existing broker registration `lovp_2pvb95j81h83dtygk1yvdngzkm`; its stale display label is `MotoParts Hub`. The current app still reaches that same registration, which explains why renaming the app and published slug did not update the permission text.

Google’s own OAuth consent-screen application name is a separate branding value. If Google itself displays `MotoParts Hub` on a Google-hosted page, that value must also be renamed in the Google consent-screen branding. That setting is not visible through the project’s read-only configuration, so its current value cannot be honestly confirmed here.

## Smallest safe repair plan

1. Rename only the **display name** on the existing Lovable broker application registration from `MotoParts Hub` to `PartsPH`.
2. Preserve the same broker application ID `lovp_2pvb95j81h83dtygk1yvdngzkm`.
3. Do not recreate, disconnect, or re-register the broker application.
4. Do not change the Google Client ID/secret, callback selections, redirect URIs, Lovable Cloud authentication settings, backend configuration, application code, library version, or Rider/Shop Owner role-finalization flow.
5. In a fresh private browser session, run one Rider sign-in and one Shop Owner sign-in. Confirm the permission screen reads `PartsPH` and both users still reach their existing destinations.
6. If `MotoParts Hub` appears specifically on a page hosted by Google rather than the Lovable permission page, separately rename only the Google OAuth consent-screen app name to `PartsPH`, preserving the existing Google OAuth client and credentials.

## Change safety

A display-name-only rename is non-functional metadata. It does not need new credentials, redirects, broker identity, backend configuration, or code. The working signup/login flow should be unaffected because token exchange and routing rely on the unchanged IDs, secrets, callback URLs, and role logic—not the human-readable display name.

The only meaningful risk is accidentally replacing or recreating the broker registration instead of editing its display name. That could sever the existing credential/callback association. The repair must therefore be an in-place label update only.

## Other user-facing occurrences

No stale `MotoParts Hub` occurrence exists in the current source, metadata, manifest, or published-site identity inspected here. Based on current evidence, it is isolated to the OAuth permission/consent branding. Google’s external consent-screen branding remains unverified because that external setting is not exposed by the project configuration.
