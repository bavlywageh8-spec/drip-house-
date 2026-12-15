# DRIPHOUSE security remediation: final release package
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
