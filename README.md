# Claim Queue

[Open Claim Queue](https://coolcode.ca/claimqueue/)

<!-- coolcode:guide -->
Select November 2026 and compare year-to-date intake with finalizations. The pending figure is the balance at month end. Use the separate country table to see how the Board classified completed protection claims.
<!-- /coolcode:guide -->

## Data and interpretation

The [IRB volume reports](https://www.irb-cisr.gc.ca/en/statistics/Pages/volume-reports.aspx) cover more proceedings than the [refugee claim outcome tables](https://www.irb-cisr.gc.ca/en/statistics/protection/Pages/RPDStat2026.aspx). Compare only equivalent periods within the same source. Unusable cells in the 2013 Mozambique and 2020 Morocco rows are withheld. Shares use all reported finalizations in the row. Suppressed cells remain null. This cannot predict individual decisions or wait times.

Selections run locally. Public selection links include an edition digest in the fragment. No login or personal details are needed. CoolCode's standard site metrics remain enabled. Source links open the publisher's site.

## Expand or customize

Edit the source addresses and earliest reporting year in settings.json. Each new month and each new country appears automatically. A new annual page is checked from the April reporting month. Use python3 scripts/refresh.py --all to check the older annual editions for corrections. The ordinary run keeps monthly observations that have rolled off the publisher page.

Install Python 3.12, curl and Node 24. From the repository root run the following commands. The offline build uses only the committed public data.

```sh
python3 -m pip install -r requirements.txt
python3 scripts/refresh.py
python3 -m unittest discover -s tests
node --test tests/*.test.mjs
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Inspect the public data and screenshots. Commit configuration, code and web/data together to main. The Pages workflow tests and deploys dist. Exclude build products. The refresh workflow runs weekly and also accepts manual dispatch. A change creates a normalized edition under web/data/archive. The index keeps the capture time and SHA-256 of each edition and a separate successful-check time. Unchanged checks leave earlier editions intact. Earlier observations in the first capture describe the history available from the publisher on that day.

For changes to scope, update tool.json, this guide and the [CoolCode registrations](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md).
