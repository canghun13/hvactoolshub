# HVAC Tools Hub — November 30, 2026 weekly review

## Decision: FIX — Heat Pump operating-cost input validation

Last week's browser-blocked candidate was reproduced in the actual browser and corrected. Required blanks and numbers outside the existing form limits no longer publish results. This was a calculator correctness issue, not an explanation for Google's index exclusion. No new URL, design change, or expansion was made.

## Repository and inputs

- Repository: `canghun13/hvactoolshub`, branch `main`. Starting local HEAD, cached origin/main, and actual remote main: `4cad9749c3097932dd76fb94a304bbec78207b9c`. Actual remote checked before fetch; clean, 0 ahead / 0 behind; no sync necessary.
- The six current reports were readable without changing the originals. Prior values come from the November 23 committed review, not old raw exports.

| Attachment | Scope |
|---|---|
| hvactoolshub.com-Performance-on-Search-2026-11-30.zip | GSC Web, August 29–November 28 |
| hvactoolshub.com-Coverage-Drilldown-2026-11-30.zip | Crawled—currently not indexed, September 4–November 27 |
| hvactoolshub.com-Coverage-Drilldown-2026-11-30 (1).zip | Discovered—currently not indexed, September 4–November 27 |
| hvactoolshub.com_KeywordReport_2026. 11. 30..csv | Supplementary query report; engine and period unspecified |
| hvactoolshub.com_PageTrafficReport_2026. 11. 30..csv | Supplementary page report; engine and period unspecified |
| 보고서_개요.csv | GA4, November 2–29 |

## Search, indexing and traffic

- **GSC Web: 18 impressions, 0 clicks, 0% CTR, approximately 14.22 position** (impression-weighted from rounded daily positions). Latest seven dates November 22–28: **2/0**, versus **1/0** November 15–21. The prior rolling export had 19/0, a different window; no matched-window decline is established.
- Three exported query rows vs one: `hvac takeoff calculator` 2 impressions at 59.5, `air to air heat exchanger calculator` 1 at 2, `heat flow rate calculator` 1 at 27. No query clicks. Home was the only page row (18 impressions at 14.22; last export also showed one Duct Velocity Guide impression). US 17, Mexico 1; desktop 17, mobile 1. A missing row is not evidence of deindexing.
- **Crawled—currently not indexed: 43 → 45**, first shown on November 24 and unchanged through November 27. **Discovered—currently not indexed: 38 → 38**. The newest listed crawl is **CFM per Square Foot, November 20**; BTU Formula's November 16 crawl remains listed. They demonstrate later crawls, not recovery. The Discovered 1970 date is a missing-timestamp sentinel. No new total indexed count, Google-selected canonical, validation outcome, authenticated URL Inspection, or Googlebot host response is inferred. No broad indexing changes or recrawl submissions.
- **Supplementary page report: 60 rows / 1,275 impressions / 30 clicks**, previously 57 / 1,134 / 27. CFM definition 204/1 (186/1), Duct Area 171/2 (152/1), BTU definition 137/0 (125/0), Belt Guide 107/2 (89/2), ACH 85/1 (69/1), Fan Pulley 56/3 (53/3), Motor Sheave 49/5 (38/5).
- **Supplementary query report: 655 rows / 953 impressions / 30 clicks**, previously 587 / 857 / 27. Adjustable-sheave formula 22/0 at 1.5, BTU lookup 15/0, round-duct velocity 11/0, CFM definition 10/0. No malformed rows rejected. Unspecified engines/windows and different row grains: these are neither matched Google weekly growth nor additions to GSC totals.
- **GA4: 163 active / 160 new users, 15.65s average engagement, 716 events** (previous 117 / 114, 31.50s, 671). First-user-source users / sessions: Direct 152/157, Bing organic 9/35, Twelve.Tools directory 1/1, Yahoo organic 1/1. No Google organic row, not proven zero. Overlapping windows, direct QA and location aggregates (Singapore 47, Ashburn 15) prevent attributing the increase to Google organic or classifying visitors as bots.

## Candidates and expansion

| Candidate | Evidence and actual gap | Disposition |
|---|---|---|
| Heat Pump operating cost | In the pre-fix live browser, required blank rate published and copied zero cost; 87,601 hours and COP 0.001 also passed live calculation. A healthy HVAC Load control accepted its default/valid inputs and cleared below-floor input. | FIX now; input correctness, not a speculative growth score. |
| CFM definition / Duct Area | Supplementary traffic grew, but recent pages already address observed definition and geometry tasks; no distinct missing workflow demonstrated. | Observe, no repeat rewrite or assumed growth score. |
| CFM per Square Foot / BTU Formula | Currently excluded despite the November 20 / 16 crawl dates. A later crawl is not proof that the page should be rewritten or deleted. | Verify page-specific status when evidence is available. |

Expansion considered at decision-tree level, then stopped at the higher-priority verified defect. Existing exclusion boundary retained from handover: published workflow families, intentional integrations and recently explored exclusions were not treated as new candidates. No new funnel, scored shortlist, or expansion NO-GO is claimed. Low traffic was not the deciding gate.

## Implementation and local QA

- The existing Heat Pump form's required/min/max checks now run before any result is populated, including on live edits. This prevents `Number('')` from silently treating a blank electricity rate as zero. Explicit zero remains valid. Only supported mode/unit selections are accepted, and changing units cannot auto-convert an invalid source load into an apparently valid result. Invalid inputs clear all outputs; cooling clears the heating-only values.
- No new engineering bounds, equations, defaults, or output precision. Existing calculation remains thermal energy ÷ COP × rate for cost, with a COP 1 heating comparison. No change to HTML controls, shared Print/Copy, CSS, layout, contact, badges, GA4, generator, robots, llms.txt, cluster pages or permanent URLs. Updated Heat Pump and Home dates; moved the existing Heat Pump card to the top of Latest; updated only their sitemap lastmods.
- Added 448 assertions covering required fields, bounds, both unit/mode combinations, mode-specific results, signed savings, zero rate, reset and discovery dates. **3,702 total assertions pass**; static **108 HTML / 86 sitemap URLs / 1,223 local targets / 14 JS files**, no detected errors. **86/86** reachable without JavaScript, maximum Home depth 2. Inventory unchanged: 30 Tools, 25 Guides, 10 Comparisons, 12 References, four hubs, Home and four site-information pages. Fume Hood remains the most recent implemented cluster; Psychrometric and legacy merges remain integrated.
- Actual local browser: Calculate/Reset and clipboard passed. The electricity rate is user-supplied; the calculator makes no currency conversion. Default US: 18.76 kWh, cost 2.81. Independent SI case 7.5 kW × 8 h at COP 3 and rate 0.15: 60 kWh thermal, 20 kWh electricity, cost 3; resistance cost 9 and difference 6. COP 0.5 legitimately produces a negative heating difference (−9). Cooling hides and clears heating-only comparisons.
- Copy and Print rejected invalid results without changing the existing clipboard or printing a valid-looking output. The actual local Print button built current input/result sections (cooling 120 kWh, cost 18, no resistance row); a local-only intercept inspected the print document rather than sending it to a printer. Browser viewport 390/768/900/1024/1280/1440: all six controls, four buttons, result panel in bounds, no horizontal overflow or application console errors.

## Deployment and public acceptance

- Application commit `e5faf59a3210e6d68e547a6fe24f5adfd55813ce` pushed to `main`. [GitHub Pages deployment](https://github.com/canghun13/hvactoolshub/actions/runs/46381464847) succeeded. Public Home, Heat Pump HTML, versioned JS, sitemap, and robots returned HTTP 200 and matched local content (line endings normalized). HTTP redirected to the HTTPS apex. Both HTML canonicals were correct. Robots allows crawling and points to the canonical sitemap. No new Googlebot-specific test or authenticated indexing outcome is claimed.
- After reloading an initially cached public browser tab, confirmed the exact versioned script and all three reported failures fixed, with explicit zero still valid. Actual public Calculate, Reset, clipboard and invalid Print guard passed. 390/768/900/1024/1280/1440 all fit without page-level overflow; no application console error observed. The 390px page retains its scrollable reference table and existing header navigation, and Home's first Latest entry is the corrected Heat Pump Tool.
- Public valid Print invoked the browser print flow, pausing inspection in that tab. The valid print document was verified using the identical shared code and local browser capture; native preview pagination, PDF and physical printing were not inspected. No shared Print implementation or style changed.
- Homepage footer/badge region compared byte-for-byte apart from line endings; contact and all unrelated files preserved. The closure commit records this report and handover only; final remote SHA is verified after that push.

## Next state

1. Track the exact CFM per Square Foot and BTU Formula URLs for indexing and canonical changes rather than inferring recovery from a crawl.
2. Compare the next available matched seven-day GSC window and watch whether current query signals repeat.
3. Continue monitoring the already strengthened Belt/CFM/Duct workflows in the supplementary reports; re-enter expansion selection once no higher-priority defect is reproducible.
