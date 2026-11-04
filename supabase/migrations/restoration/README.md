# Independent Partrove restore, 2026-11-03

Destination: `ldssngihrpkuoijsojlt`, in the owner's Supabase organization,
Singapore. This directory records the isolated snapshot restore performed on
2026-11-03. At that time the application still used the Lovable source.

**Current status, 2026-11-04:** default local commands and the cleaned Vercel
presentation deployment now use this owner-controlled destination. The accepted
colour/contrast follow-up is implemented and tested locally but not published.
The source Lovable database/deployment/Git connection remain intact pending the
owner's final-sync/disconnection decision. See the latest dated sections of
`docs/LOVABLE_MIGRATION_READINESS.md` for evidence and recovery limits.

Two distinct paths lead to the same application schema:

- **Existing snapshot:** `partrove_20261103_schema_snapshot.sql` was extracted
  from the verified original archive with PostgreSQL's official `pg_restore`.
  Its scope is application schema, PostGIS, the auth profile trigger, storage
  policies and applicable grants. It excludes managed schema definitions,
  source ownership/default-role ACLs, and Lovable's `sandbox_exec` role. Its
  empty-destination guard prevents accidental replay over existing tables.
  The restore was recorded by Supabase as version `20261103120215`.
- **Fresh historical replay:** the 21 historical root SQL files establish the
  application schema. The root `20261103120215` file then preserves the live
  null-safe Google signup fix and provisions the three private buckets. This
  sequential replay path has not been exercised against a second clean
  database in this workstream.

The restored destination's 21 function definitions and effective privileges,
38 application/storage policies, and account-role counts were compared with
the source and matched. All ten account/application table data fingerprints
matched, excluding the three image-reference fields intentionally cleared
under the owner's sample-image decision.

After that verification, the 21 historical root versions were **adopted as
already represented by the snapshot** in the destination migration ledger.
They were not individually executed on top of the snapshot, and the source
Lovable migration history was not modified. The existing snapshot record was
retained. The local root counterpart records the net correction required by
historical replay; the full original restore DDL is kept in this subdirectory.

Do not execute this subdirectory's snapshot after running the historical root
migrations. Future incremental migrations belong directly in the parent
directory and must follow normal review and verification.

Data, accounts/password hashes, private restore payloads and verification
manifests are **not** stored here. They remain in the ignored local backup
directory. The restore imported users and identities, but no source sessions,
refresh tokens, storage object rows, or sample file bytes. It preserved
existing UUID relationships and cleared sample avatar/logo/photo references
only in the destination. It did not change source records.

This is not a completed production cutover. Independent Google OAuth, email
delivery/redirect configuration, Maps credentials, frontend integration,
hosted/device acceptance and Lovable retirement remain separate steps. See
`docs/LOVABLE_MIGRATION_READINESS.md` for current evidence and limitations.
