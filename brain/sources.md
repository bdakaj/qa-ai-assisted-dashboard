# Sources (demo)

- **Release-compare reports:** `../qa-reports/RELEASE-COMPARISON-*.md`
- **Ticket QA reports:** `../qa-reports/SHOP-*.md`
- **Test management:** regression cycles SHOP-R2–R9; smoke cycle SHOP-R1
- **Test case export:** `ZEPHYR_TOKEN=… QA_PROJECT_KEY=SHOP REGRESSION_CYCLES=SHOP-R2..SHOP-R9 SMOKE_CYCLE=SHOP-R1 python3 tools/export_test_cases.py test-cases.md`, then `python3 tools/build_index.py`
