# Regenerates reports/FINAL_SECURITY_REPORT.md, README.md and reports/CHANGE_LOG.md from the real result files and file checksums.
import json, pathlib, hashlib, datetime
REL = pathlib.Path(__file__).resolve().parents[1]; RES = REL / 'tests' / 'results'
L = lambda n: json.loads((RES / n).read_text())
st, sq, bw, bs = L('static_results.json'), L('sql_static_results.json'), L('browser_results_final_website.json'), L('browser_results_staging_build.json')
sh = lambda p: hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
t = lambda d: f"{d['totals'].get('PASS',0)} PASS / {d['totals'].get('FAIL',0)} FAIL / {d['totals'].get('BLOCKED',0)} BLOCKED"
s4 = {}
for r in st['results']:
    if r['id'] == 'S4': s4[r['name'].split(' vs ')[0] + ('/orig' if 'vs original' in r['name'] else '/b1')] = r['evidence']
files = [('website/admin.html', 'CHANGED'), ('website/index.html', 'CHANGED'), ('website/orders.html', 'UNCHANGED (byte-identical to the original upload)'), ('website/smoke-background.svg', 'ADDED EARLIER (placeholder: the original CSS referenced a file that was not in your upload)')]
rows = "\n".join(f"| `{p}` | {s} | sha256 `{sh(REL/p)[:16]}...` |" for p, s in files)
rep = f"""# DRIPHOUSE: FINAL SECURITY REPORT
Generated {datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}. **Production was not touched. No SQL was executed anywhere. Nothing was deployed. No staging environment was available.**

## 1. Overall security assessment (based only on available evidence)
- **What the evidence supports.** Your exported database definitions show RLS enabled on all 20 public tables; owner-only policies on orders, order items, profiles, chat and support data; admin-only policies on promo codes, discounts, repairs and storage writes; a role-protection trigger (`trg_block_role_change`); a server-side order function that prices from the database and requires a confirmed, non-anonymous user; a `CHECK (stock >= 0)` constraint. None of that has been tested against a live database.
- **What this release changed.** Website code only is actually changed (`admin.html`, `index.html`). Database and Storage fixes are **prepared as SQL but not applied or executed anywhere**.
- **What I can honestly claim:** the changed frontend behaves as designed in a real browser **with the Supabase client mocked**; the SQL has passed text checks only.
- **What I cannot claim:** that the site is secure, that any SQL is valid or correct, that anything works against real Supabase, or that Storage and Auth behave as expected. The largest open risks are in section 8.

## 2. Status of every finding
Status key: FIXED = implemented in the delivered files *and* tested in the environment available here (never live Supabase). NOT FIXED with "fix prepared" = SQL written but not executed or validated.

| ID | Finding | Status | Evidence / what is done | Live-tested |
|---|---|---|---|---|
| SEC-01 | `check_discount` (SECURITY DEFINER, reads admin-only `discounts`) executable by PUBLIC/anon | **NOT FIXED: fix prepared** (`sql/01`, section SEC-01) | ACL in export: PUBLIC, anon, authenticated. Not called by any site file; not referenced by any other exported function, policy or trigger. Revoke from those three roles; snapshot for rollback; no commercial behaviour touched. | No |
| SEC-02 | Customer-controlled URL rendered as "Open in Google Maps" | **FIXED (code)** | Strict host + path allow-list; redirect endpoints rejected (e.g. `maps.google.com/url?q=`). 13 legitimate and 42 hostile URLs unit-tested; hostile orders rendered in a real browser (mocked data): no script ran, no link to an attacker host, genuine Maps link kept. | No (mocked) |
| SEC-03 | `apply_promo` callable anonymously, no rate limit | **OUT OF SCOPE** (promotion/checkout) | Risk documented in section 8 with future options. No change made. | n/a |
| SEC-04 | Unlimited anonymous inserts: `newsletter_subscribers`, `site_visits` | **NOT FIXED: partial fix prepared; rate limiting BLOCKED** | `sql/01` adds `NOT VALID` CHECK constraints (email shape/length <= 254; page 1-120; visitor_id 1-64). Column names are evidenced by the site's own insert payloads; each constraint is skipped and reported BLOCKED if the column is missing or not text. Does not stop volume: that needs CAPTCHA or an Edge Function (a decision and a front-end change). | No |
| SEC-05 | `shop-images` bucket: no size or MIME restriction | **NOT FIXED: fix prepared** (`sql/02`) | Same limits as the other two buckets (5 MB; jpeg/png/webp/gif). Supabase protection triggers exist on `storage.buckets` (bodies not exported), so SQL may be refused: the script then says so and you set it in the dashboard. Visibility unchanged. | No |
| SEC-06 | Anyone can list all file names in the public buckets | **NOT FIXED: fix prepared** (`sql/02` additive admin read policies; `sql/02b` drops the public listing policies) | `02b` is separate and must pass staging tests first: public image URLs are *expected* to keep working but that is unverified. | No |
| SEC-07 | Raw Supabase errors shown at login | **FIXED (code)** | Admin login and customer sign-in/reset show fixed, translated messages (EN/AR). Browser-tested with mocked errors incl. database-style text. Not changed on purpose: raw text in admin-only toasts (visible only to a signed-in admin) and checkout error text (out of scope). | No (mocked) |

### Other items covered by this release
| Item | Status | Notes |
|---|---|---|
| Server-side admin authorization (frontend no longer trusts `profiles.role`) | **FIXED (code)** | Uses `is_admin()` (exists in your database; same rule). Verified in the browser mock: `is_admin` is called before any protected table is requested; an anonymous visit loads nothing. |
| Session handling: cross-tab logout, token-refresh re-check, revoked admin | **FIXED (code)** | Mocked tests pass. Real expiry/refresh behaviour NOT TESTED. |
| Non-admin rejected with `signOut({{scope:'local'}})` | **FIXED (code)** | Argument verified in the mock; the real effect on other devices is NOT TESTED. |
| XSS review of the 3 pages | No confirmed XSS | Static scan of all template interpolations at every depth plus manual review; every ambiguous case is escaped, set via `textContent`, or admin-controlled. Hostile data in many fields was rendered in a real browser: nothing executed. Defense-in-depth added: CSS `url()` values are sanitised (`cssUrl`; the original allowed extra CSS declarations: 9 injected properties before, 1 after) and ids/status values in admin templates are escaped. Cart quantity from localStorage left alone (it is the visitor's own data in the commerce area). |
| CSP | **PARTIALLY FIXED** | `admin.html`: hash-based script-src, no `unsafe-inline` for scripts (tested: injected inline script and handler blocked). `index.html`, `orders.html`: unchanged (reasons in `deployment/HOSTING_AND_HEADERS.md`). Style `unsafe-inline` remains everywhere. |
| Frame protection | **PARTIALLY FIXED** | Script-based only (GitHub Pages cannot send frame headers). |
| Referrer policy | **FIXED** (admin) | `no-referrer`. |
| SRI / pinned Supabase library | **BLOCKED** | No network to fetch and hash it; you must choose the tested version. `tools/sri_helper.py` is ready. |
| HSTS, nosniff, Permissions-Policy | **NOT FIXED** (hosting limit) | See `deployment/HOSTING_AND_HEADERS.md`; verify with `curl -I`. |
| MFA for admins | **NOT FIXED** | Needs dashboard setup plus a code and RLS change. Instructions in the dashboard document. |
| Excess table privileges (TRUNCATE/REFERENCES/TRIGGER) | Optional, prepared (HARD-03) | Opt-in in `sql/01`. Your grants export covered only 8 of 20 tables. |
| Legacy admin-passcode functions executable by anon | Prepared (HARD-02) | Behaviour-preserving: their bodies already require `is_admin()`. |
| Staging environment | **BLOCKED** | No staging project or network. |

## 3. Files changed
All delivered under `security/final-release/website/`. Your uploaded originals were never modified.

| File | Status | Checksum |
|---|---|---|
{rows}

- **admin.html** vs original (lines removed / added): {s4.get('admin.html/orig','see diff')}. Batch 1 (server-side admin check, safe Maps links, generic login errors, local sign-out for non-admins, one guarded auth listener) plus this release (hash-based CSP, referrer meta, frame script, `cssUrl` in 5 CSS `url()` contexts, escaped ids and status values). Full diffs: `reports/diffs/`.
- **index.html** vs original: {s4.get('index.html/orig','see diff')}. Batch 1 customer error messages (`a_failed`) plus `cssUrl` in the variant swatch style.
- **Design and behaviour unchanged:** all `<style>` blocks and all markup outside scripts are byte-identical to the originals (3 pages checked).
- **Unchanged:** `orders.html`; everything in your uploads folder.
- **Moved earlier (not deleted):** four conflicting first-batch files are in `outputs/superseded_DO_NOT_RUN/`. Batch 1 SQL (`remediation/batch1/database`) is superseded by `sql/` here and carries a notice.

## 4. SQL prepared (none executed; none validated by PostgreSQL)
| File | What it changes |
|---|---|
| `sql/00_preflight.sql` | Read-only. Stops on missing tables/functions/buckets, RLS off, or `trg_block_role_change` missing or disabled. |
| `sql/01_database_security.sql` | New private schema `dh_security_backup` (bookkeeping and snapshots). SEC-01 revoke; HARD-02 revoke (anon/PUBLIC only); SEC-04 three NOT VALID checks; HARD-03 optional. |
| `sql/02_storage_security.sql` | SEC-05 shop-images limits (soft-fail to the dashboard); SEC-06a two admin read policies (additive). |
| `sql/02b_storage_listing_restriction.sql` | SEC-06b drops the two public listing policies after verifying their definitions. Staging-test first. |
| `sql/03_security_tests.sql` | Part 1 catalogue assertions (read-only). Part 2 role simulations (staging-only; every write undone). |
| `sql/99_rollback.sql` | Snapshot-based undo of exactly what 01/02/02b recorded. |
| `sql/staging_only/*` | Earlier staging helpers (inspect profiles, setup helpers, INSERT-only test admin). |

Written into the files and text-checked: one transaction each; target guard; no DELETE of data; no trigger disabled; create_order, apply_promo and best_sellers untouched.

## 5. Tests actually performed
| Group | Environment | Result |
|---|---|---|
| Static analysis (syntax, structure, design unchanged, secrets, URL unit tests, DOM-sink comparison, CSP currency) | LOCAL-STATIC | {t(st)} |
| SQL text checks | LOCAL-STATIC (SQL not executed) | {t(sq)} |
| Real-browser tests, final website | MOCKED-BROWSER (Chromium; Supabase client mocked; every `*.supabase.co` request aborted; none attempted) | {t(bw)} |
| Same browser tests on a generated staging build | MOCKED-BROWSER | {t(bs)} |

Full list with evidence: `tests/results/TEST_REPORT.md`. Re-run all: `bash tests/run_all_tests.sh`.

## 6. Test failures
**None in the final runs.** During development several of my own harness checks failed and were fixed after diagnosis (listed at the end of the test report). 3 static results are BLOCKED (the SRI finding, once per page).

## 7. Staging environment status
**BLOCKED.** No staging Supabase project, credentials or network access were available, so no staging SQL, database, Storage, Auth or live-browser test was possible. Everything needed is prepared (`deployment/DEPLOYMENT_GUIDE.md`, `tools/make_staging_build.py`, `sql/`). The staging build generator was tested with dummy values only.

## 8. Remaining risks (highest first)
1. **No live evidence.** Policies, grants, functions, Storage and Auth are as exported; nothing was tested against them.
2. Anonymous promo probing (SEC-03) and anonymous insert volume (SEC-04) remain; both need a rate-limit decision.
3. Admin has no MFA enforcement.
4. The Supabase script has no integrity pin (moving-version CDN risk on all three pages, including the admin page).
5. `index.html` and `orders.html` keep `unsafe-inline` script CSP; GitHub Pages sends no custom security headers; framing protection is script-only.
6. Unverified (need columns or tests): other writable columns on `profiles`; sensitive columns in publicly readable `products`, `site_settings`, `product_reviews`; owners can edit any column of their own chat/support rows; no length limits on support messages; grants on the 12 tables the export did not cover; `create_order` does not check `products.active` (out of scope).
7. Raw error text in admin-only toasts (a signed-in admin sees database messages).

## 9. Dashboard settings you must review manually
See `deployment/SUPABASE_DASHBOARD_SETTINGS.md`.

## 10. Exact order for staging migrations
`00_preflight` -> `03_security_tests` (baseline) -> `01_database_security` -> `02_storage_security` -> storage and browser tests -> `02b_storage_listing_restriction` -> storage tests -> `03_security_tests` (after; zero FAIL) -> rollback drill (`99_rollback`) -> re-apply. Details: `deployment/DEPLOYMENT_GUIDE.md`.

## 11. Production deployment checklist (later, approved release)
`deployment/DEPLOYMENT_GUIDE.md`, section F.

## 12. Rollback
`deployment/ROLLBACK.md` (website: checksummed backups; SQL: `99_rollback.sql`).

## 13. Actions that still require your approval
1. Starting staging (creating the project and importing the schema dump, which needs your production password typed locally).
2. Running any SQL, even on staging.
3. Any production release.
4. A decision on SEC-03 (promo abuse) and the rate-limit approach for SEC-04 (CAPTCHA or Edge Function).
5. Decisions on MFA enforcement, hosting or proxy for security headers, and pinning versus self-hosting the Supabase library.
6. Whether `index.html` may be refactored (two inline handlers) to allow a hash-based CSP.
"""
(REL / 'reports' / 'FINAL_SECURITY_REPORT.md').write_text(rep)
(REL / 'README.md').write_text("""# DRIPHOUSE security remediation: final release package
**Production untouched. No SQL executed. Nothing deployed. Staging not available (BLOCKED).** Read `reports/FINAL_SECURITY_REPORT.md` first.

| Folder | Contents |
|---|---|
| `website/` | Final corrected `admin.html`, `index.html`; `orders.html` byte-identical to the original; placeholder `smoke-background.svg`. |
| `backups/` | Original files, Batch 1 versions, `SHA256SUMS`. |
| `sql/` | `00_preflight`, `01_database_security`, `02_storage_security`, `02b_storage_listing_restriction`, `03_security_tests`, `99_rollback`, and `staging_only/`. **None executed.** |
| `tests/` | `run_all_tests.sh`, browser tests (`browser/`), static tests (`static/`), results and `TEST_REPORT.md` (`results/`). |
| `reports/` | `FINAL_SECURITY_REPORT.md`, `CHANGE_LOG.md`, diffs of every changed file. |
| `deployment/` | `DEPLOYMENT_GUIDE.md`, `ROLLBACK.md`, `SUPABASE_DASHBOARD_SETTINGS.md`, `HOSTING_AND_HEADERS.md`. |
| `tools/` | `make_staging_build.py` (staging copies; refuses production and secret keys; recomputes CSP hashes), `update_csp_hashes.py`, `sri_helper.py`, `generate_reports.py`. |

## Execution order
1. Review the report and the diffs. 2. Optionally re-run the local tests: `bash tests/run_all_tests.sh`. 3. Build staging (`deployment/DEPLOYMENT_GUIDE.md`, section B). 4. Staging SQL in the order in section C. 5. Staging tests (D) and the rollback drill (E). 6. Only then ask for a production release (F).

## Safety rules built into the package
Every SQL file refuses to run until you edit its target line; none disables a trigger, deletes data, or changes ordering, checkout, promotions or payments. Do not use anything from `outputs/superseded_DO_NOT_RUN/`.
""")
allf = sorted(p for p in REL.rglob('*') if p.is_file() and p.name != 'SHA256SUMS_final.txt' and '__pycache__' not in str(p) and p.name != 'CHANGE_LOG.md')
cl = ["# Change log and checksums\n", "## Changed website files\n- `website/admin.html`, `website/index.html` (see FINAL_SECURITY_REPORT section 3 and `reports/diffs/`)\n", "## Unchanged\n- `website/orders.html` (byte-identical to the upload), all uploaded files, production Supabase, production site\n", "## Moved earlier, content preserved\n- `outputs/superseded_DO_NOT_RUN/`: 4 obsolete first-batch files with checksums\n", "## Created in this release\nEverything else under `security/final-release/`\n", "## SHA-256 of every file in this release (also in `SHA256SUMS_final.txt`)\n", "```"]
cl += [f"{sh(p)}  {p.relative_to(REL)}" for p in allf]; cl.append("```")
(REL / 'reports' / 'CHANGE_LOG.md').write_text("\n".join(cl))
(REL / 'SHA256SUMS_final.txt').write_text("\n".join(f"{sh(p)}  {p.relative_to(REL)}" for p in allf) + "\n")
print('generated: report, README, change log, SHA256SUMS_final.txt;', len(allf), 'files checksummed')
