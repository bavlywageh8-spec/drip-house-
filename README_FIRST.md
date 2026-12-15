# DRIPHOUSE — consolidated security review package

**STATUS: REVIEW PACKAGE ONLY — NOT APPROVED FOR DEPLOYMENT OR SQL EXECUTION.**

This ZIP consolidates the useful material supplied in the latest Claude archive and the two original static-check files supplied separately. It removes macOS metadata and duplicate ZIP wrappers, organizes the files, and marks all SQL as review-only or DO_NOT_RUN. It does not change the contents of the supplied website or SQL files.

## Important contents

- `website/candidate_review_required/`: reconstructed candidate HTML from the nested `files copy/` folder. The release-integrity report says its reconstruction passed local checks, but the separate `SOURCE_FILE_HASHES.txt` does not match these candidate HTML hashes. Do not deploy until that discrepancy is resolved.
- `website/batch1_reference/`: older Batch 1 reference pages, not the latest candidate.
- `backups/`: original pages and Batch 1 copies.
- `sql/final_candidates_NOT_FOR_EXECUTION/`: the six proposed final SQL scripts, preserved unchanged but renamed `.REVIEW_ONLY` because SQL review identifies unresolved issues and no PostgreSQL execution/validation has occurred.
- `sql/staging_only_NOT_FOR_EXECUTION/`: staging helper SQL, also not approved to run.
- `sql/superseded_DO_NOT_RUN/`: legacy and Batch 1 SQL files that must not be run.
- `tools/`, `tests/`, `reports/`, `deployment/`: supporting tools, historical results, review documents and runbooks.

## Critical unresolved issues from the supplied SQL review

- SR-01: release gate is a typed string and does not verify the actual Supabase project identity.
- SR-02: rollback is all-or-nothing if the Storage restore raises an exception.
- SR-03: stale snapshots can survive rollback and re-apply; rollback/re-apply safety is not established.
- SR-04 to SR-09: rollback verification, missing-object guards, grant-option preservation, misleading snapshot message, and policy-definition checks need review.
- SR-10 to SR-12: dependency/function definitions and ACL assumptions are not fully verified from the supplied exports.
- SR-14 and SR-17: test design and public-bucket URL behavior need real staging validation.

## Test evidence — do not over-interpret

The supplied reports record local static checks and browser tests using a mocked Supabase client. They are not live Supabase tests, not PostgreSQL syntax validation, and not penetration testing. No SQL was executed and no production deployment was performed by this packaging step.

The first-Claude historical checker result (`41 PASS / 0 FAIL`) is retained separately and remains text-only evidence.

## Before any deployment

1. Resolve the candidate HTML hash mismatch and designate one canonical release build.
2. Resolve the SQL review findings and obtain an independent PostgreSQL review.
3. Create a separate staging Supabase project and run the staging plan using fake data only.
4. Test apply, permissions, Storage behavior, rollback, and re-apply on staging.
5. Only after documented approval should a separate production release be considered.

**Do not upload these candidate files to the live site or paste any SQL into production Supabase.**

## Additional source archive added (2026-12-02)

The user's `driphouse .zip` has been preserved under `incoming_source_snapshot/`.
It contains the original storefront/admin/orders HTML, `_headers`, the SVG background,
a Supabase Storage image export, historical SQL migrations, and its original README.
The three HTML pages are byte-for-byte identical to the `backups/original_*.html`
files already in this package. They are preserved separately for traceability.

All SQL from the added archive is isolated in
`incoming_source_snapshot/sql_legacy_DO_NOT_RUN/` and renamed with `.DO_NOT_RUN`.
Do not follow the run instructions in the historical README. None of these files
has been approved for execution.
