# QA Brain (demo)

Domain knowledge the release-readiness analysis uses to choose tests and explain risk. Every claim points to a source that can be opened.
**Everything here is fictional demo data for the Acme Shop project.** In a real setup this folder holds your own project's knowledge and stays private.

| File | What it holds | Source |
|---|---|---|
| `test-cases-index-1.md`, `test-cases-index-2.md` | One line per regression case (key, smoke flag, name), grouped by cycle and split in two so each part fits in one Read. Read both first. | Built from `test-cases.md` by `tools/build_index.py` |
| `test-cases.md` | Full regression catalogue: objective and steps with expected results | Test management export (Zephyr), cycles SHOP-R2–R9; smoke set SHOP-R1 |
| `areas-and-combinations.md` | Areas that broke after release, and the combinations that caused it | Hotfix history, release reports |
| `customer-setups.md` | Storefront and client setups that change behaviour | Support tickets, QA reports |
| `lessons-learned.md` | Rules learned when the analysis missed something | QA work |
| `sources.md` | Where the other evidence lives | `../qa-reports/` |

After the test management export changes, refresh with `tools/export_test_cases.py`, then rebuild the index with `tools/build_index.py` (see `sources.md`).
