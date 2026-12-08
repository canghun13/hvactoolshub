# HVAC Tools Hub — December 8, 2026 weekly review

## Decision: EXISTING-UPGRADE GO — driven sheave screening within Fan Law

Add a mode to the existing Fan Law Calculator to estimate a driven pitch-diameter bound from a known fan-shaft power allowance, optionally constrained by an actual manufacturer fan RPM limit. Update the existing Belt and Sheave guide to route this decision to the mode. No new URL or cluster. This is a user-workflow improvement, not a remedy or a prediction for Google indexing.

## Repository and current attachments

- `canghun13/hvactoolshub`, branch `main`; start local HEAD, fetched origin/main and actual remote main all `4a71847a8dc9f3bb33467c18960f14f9278144b3`. Actual remote confirmed before fetch, 0 ahead / 0 behind, clean. No other checkout or environment change, setup/install, reset, stash or overwrite.
- All six current attachments were readable. Originals unchanged; ZIP entries read in memory. Previous values were taken from the committed November 30 review. The supplementary CSVs use quoted fields this week; escaped quotes and commas were preserved, with zero rejected data rows.

| Source | Period and grain |
|---|---|
| hvactoolshub.com-Performance-on-Search-2026-12-08.zip | GSC Web, September 6–December 5 |
| hvactoolshub.com-Coverage-Drilldown-2026-12-08.zip | Crawled—currently not indexed, September 14–December 4 |
| hvactoolshub.com-Coverage-Drilldown-2026-12-08 (1).zip | Discovered—currently not indexed, September 14–December 4 |
| hvactoolshub.com_KeywordReport_2026. 12. 8..csv | Supplementary queries; search engine and measurement period unspecified |
| hvactoolshub.com_PageTrafficReport_2026. 12. 8..csv | Supplementary pages; search engine and measurement period unspecified |
| 보고서_개요.csv | GA4, November 10–December 7 |

## Search and indexing

- **GSC Web: 20 impressions, 0 clicks, 0% CTR, position 14.15**. The Home row agrees with the impression-weighted daily calculation (283/20). Matched seven-day periods: November 29–December 5 **3/0** versus November 22–28 **2/0**. Rolling 18→20 uses different endpoints. The small sample does not establish broad growth.
- Three query rows, unchanged diversity: `air to air heat exchanger calculator` 2 impressions at 2.0 (was 1 at 2.0), `heat flow rate calculator` 2 at 28.5 (was 1 at 27), `hvac takeoff calculator` 2 at 59.5 (unchanged). Home is the only exported GSC page row. US 18, Mexico 1, Singapore 1; desktop 20. These GSC terms are not evidence of demand for the new Fan Law mode or of a new heat-exchanger cluster.
- **Crawled 45→47** first appears on November 28; **Discovered 38→38** through December 4. CFM per Square Foot (November 20) and BTU Formula (November 16) remain excluded with the same last-crawl dates. All 85 detail URLs are distinct and present in the current 86-URL sitemap, with no cross-report overlap; Home is the only sitemap URL absent from the two supplied cohorts. This is a cohort comparison, not a fresh overall indexed count, a new deindexing count, or proof that any URL recovered. Discovered dates are 1970 placeholders.
- No fresh authenticated URL Inspection, Google-selected canonical, host crawl stats, validation outcome, manual-action report or total indexed chart supplied. No reindexing requests or mass changes made. The [Google Page indexing report help](https://support.google.com/webmasters/answer/7440203?hl=en) distinguishes these exclusions from proof of a block. The next useful check is page-level Inspection for the two known recrawls and the enhanced Fan Law URL.

## Supplementary search and GA4

- Page report: **62 rows / 1,357 impressions / 32 clicks**, previously 60 / 1,275 / 30. CFM definition 217/1 (204/1), Duct Area 188/2 (171/2), BTU definition 127/0 (137/0), Belt Guide 120/2 (107/2), ACH Guide 92/1 (85/1), Fan Pulley 58/3 (56/3), Motor Sheave 57/5 (49/5), Fan Law 31/2 (30/2). Values are impressions/clicks, not verified Google organic.
- Query report: **681 rows / 999 impressions / 32 clicks**, previously 655 / 953 / 30. Adjustable-sheave formula 22/0 at 1.5; BTU lookup 14/0; round duct velocity 11/0; CFM definition 11/0; equivalent duct diameter 7/0. The minimum-driven-sheave/BHP question has three separately exported variants totaling 10 impressions/1 click (main row 6/1 at 3.33). `fan sheave calculator` plus a spelling variant record 8/1; `max fan sheave calculator` 2/1. These counts indicate repeat intent in this export, not unique people or volume estimates; do not add them to the page report or GSC.
- GA4: **216 active / 214 new**, 10.16 seconds mean engagement, 824 events (prior 163/160, 15.65 seconds, 716). Direct 203 first-source active users/205 source sessions; Bing organic 10/36, DuckDuckGo organic 1/2, Twelve.Tools directory 1/1. Google organic not listed, not proven zero. Overlapping reporting windows, high Direct share and city aggregates (Singapore 84, Ashburn 7) limit attribution; no bot classification. No meaningful Google organic growth confirmed.

## Technical health and candidates

- Focused live Home, Heat Pump, Fan Law, CFM per Square Foot, BTU Formula, sitemap and robots returned HTTP 200; sampled canonicals self-match, index/follow and no X-Robots-Tag seen, robots allows crawl. The November 30 Heat Pump asset reference persists. The previous static discoverability fix remains intact. No new hard defect or new verified Googlebot fetch failure demonstrated. No blanket index audit, no claim of an authenticated Googlebot test.
- Before change, the actual Fan Law page only accepted already-proposed RPM and scaled airflow, pressure and power; default 5,500 CFM, 1.815 in. w.g., 6.655 hp. The Motor Sheave page calculated driver diameter given target speed and was a healthy control (4.571 in). The site did not invert the fan-power law to give a driven-sheave diameter bound. This was missing functionality, not an error in either existing calculation.

| Candidate | Evidence / gap | Score and outcome |
|---|---|---|
| Fan Law / Belt | Repeated minimum-driven-sheave and fan-sheave queries; workflow pages already receive clicks. Existing forward tools require a target RPM and do not solve from a power budget. One inverse mode closes that gap without a duplicate URL. | **87/100**: 21/25 search, 24/25 gap, 18/20 value, 10/15 SERP opportunity, 14/15 effort/impact. GO. This is a judgment, not a traffic forecast. |
| Duct Area | 188/2; round and rectangular area cases already covered. No matched missing geometry/unit output established. | Observe; no score needed. |
| ACH Guide | 92/1 and repeat supply/exhaust questions, but the current guide already answers that boundary directly. | Observe; no score needed. |

Expansion considered in the priority tree; not entered after the stronger existing-workflow GO. Current exclusion records reviewed (implemented BTU, Airflow, Duct, Load, Refrigeration, Psychrometrics, Heat Pump, Belt, Fume Hood; intentional merges; prior discovery/HOLD/NO-GO areas including heat-exchanger LMTD/UA, hydronics, fan power and air-density). No 40-family funnel, expanded shortlist, or expansion NO-GO claimed. No low-traffic veto.

## Technical evidence and implementation

- [Greenheck fan-performance technical guide](https://webcontent.greenheck.com/atg-cms-prod/docs/librariesprovider2/application-articles/application-articles/perf_basics.pdf#page=4) supports the cube relation at comparable fan/system/density conditions. [Training material filed with the California Energy Commission](https://efiling.energy.ca.gov/GetDocument.aspx?DocumentContentId=7710&tn=211956-11#page=26) gives the inverse RPM ratio for changing the driven rather than driver diameter.
- Worked relations: power ratio = cube root of (verified fan-shaft power limit / baseline fan-shaft power). If both current and documented maximum fan RPM are entered, use the lesser of that ratio and (RPM limit / current RPM). Divide current driven pitch diameter by that ratio. The current motor RPM and driver are held fixed. A motor nameplate is not a verified fan-shaft allowance. No catalog sizing, belt-efficiency guess, rating approval, or default OEM threshold. A partial RPM pair blocks; no pair explicitly gives a power-only result. A limit below baseline indicates a slower modeled operating point. Switching units clears dimensional fields rather than reinterpreting them.
- The public [LONGWELL drive calculator](https://www.longwellfans.com/resources/belt-drive-pulley-calculator/) offers target-RPM pulley sizing and power checks; the [Ensign fan affinity calculator](https://ensign.software/free-calculators/fan-affinity-calculator/) predicts duty from speeds. The bounded inverse mode serves a narrower task than these two inspected input paths. This does not establish a universal SERP gap, exclusive functionality, or rankings.
- Existing Forward mode is unchanged. The single form disables inactive controls, clears previous outputs on mode/input changes, and uses unchanged shared Copy/Print so results and units reflect the current mode only. Mechanically equivalent ratios are supported with inches/hp or mm/kW, without quietly reinterpreting values. Sources, worked checks, limitations and the interpretive FAQ are visible HTML. Existing Guide now links to the mode's section. Home Latest and the three affected sitemap dates updated; no URL, hub-card inventory, llms.txt, robots, global CSS, analytics, contact, shared Print code or protected Home badge changed.

## Local QA

- **3,958 assertions pass**, including 257 new mode tests and the original 1,000 Belt regressions. A previous Heat Pump Latest regression now checks stable ordering/date matching instead of requiring that historical article to remain first forever. Static **108 HTML / 86 canonical sitemap URLs / 1,225 local targets / 14 JS assets**, zero detected static errors; maintained URLs **86/86** reachable from Home initial HTML in at most two links. Inventory remains **30 Tools / 25 Guides / 10 Compare / 12 Reference**, four hubs, Home and four information pages.
- Browser: verified default forward result, 5.410678 in from the 6 in and 5.5 / 7.5 hp power-only sample, 5.714286 in and 6.366938 hp with 1,000 / 1,050 RPM, and 137.431233 mm in an independent equivalent-ratio SI sample. Partial RPM gives no output. Test covers negative, empty, zero, nonfinite, supported bounds and invalid selections. Reset and Copy work; valid Print summary contained current form and outputs only, with no form controls/links to inactive inputs. It was captured locally without physical printing. Existing Pulley, Motor Sheave and Belt Length controls returned 875 RPM, 4.571 in and 59.05 in. Guide fragment navigation works.
- 390/768/900/1024/1280/1440 checked with actual browser, bounding boxes, mobile screenshot and interaction; no page-level overflow or local console errors.

## Deployment and public acceptance

- Application commit `115795ccce7ff217ab965f06fed3880f8abf45d0` pushed to `main`; [GitHub Pages run 47971672970](https://github.com/canghun13/hvactoolshub/actions/runs/47971672970) succeeded. Public Tool, Guide, Home, versioned JS, sitemap and robots returned HTTP 200 and matched local source after line-ending normalization. HTTP reaches the HTTPS apex; the three changed HTML canonicals self-match. The sitemap still lists exactly 86 URLs, with three changed lastmod values only.
- Refreshed the initially cached public tab to the revision. Verified original default and Reset, US power-only and RPM-capped scenarios, SI with explicit dimensional re-entry, partial RPM clearing, clipboard text and invalid Copy/Print blocking. Verified the valid browser-generated print summary locally with the same shared code; native preview pagination/PDF/physical printing was not inspected.
- Checked the Tool, Guide and Home in Chromium at 390/768/900/1024/1280/1440; checked controls/results, guide heading/body/table wrapper and Latest cards. Responsive screenshot and interaction confirm no page-level overflow; no application console errors observed. Production Guide link reaches the Fan Law form. Home Latest order begins with Fan Law, Belt and Sheave Guide, then Heat Pump. The public Motor Sheave control still returns 4.571 in.
- Home protected footer/badge region compared unchanged; no contact, GA4, shared Print, unrelated source, alternate project or browser/OS setting touched. Documentation-only closure pushed separately; verify final local, fetched and actual remote equality after that push.

## Next state

1. Use fresh GSC page-level inspection to distinguish indexing, canonical and crawl state for CFM per Square Foot, BTU Formula and the upgraded Fan Law page.
2. Compare the next matched seven-day GSC window; keep supplementary and GA4 figures separate.
3. Monitor whether users find the new screening workflow from the existing guide and whether the same query family persists; do not launch a duplicate sheave URL.
