# HVAC Tools Hub — December 21, 2026 weekly review

## Decision: FIX — Psychrometric Calculator required-input validation

A live browser reproduced an invalid air state: a missing dry-bulb temperature was interpreted as zero, and copied results looked valid. Changing SI to IP also turned the missing temperature into 32°F. Repair this existing calculator without changing its moist-air equations, merging or splitting pages, or creating a new cluster. This is not an established cause of Google index exclusion.

## Repository and current inputs

- Repository `canghun13/hvactoolshub`, branch `main`. Starting local HEAD, cached origin/main and actual remote main all `783585dd46aa2e261a10bd4d0a4e3e6082411b84`. Actual remote verified before fetch; clean 0/0. Existing checkout reused. Git's ownership warning handled by a command-scoped safe.directory for that verified checkout; no persistent configuration, install, reset, stash or other project change.
- All six current reports were parsed, originals unchanged, ZIP entries read in memory. Prior comparison from the committed December 8 review. The supplementary export's quoted fields and embedded commas were preserved, zero rejected rows.

| Attachment | Actual scope |
|---|---|
| hvactoolshub.com-Performance-on-Search-2026-12-21.zip | GSC Web, September 20–December 19 |
| hvactoolshub.com-Coverage-Drilldown-2026-12-21.zip | Crawled—currently not indexed, October 4–December 18 |
| hvactoolshub.com-Coverage-Drilldown-2026-12-21 (1).zip | Discovered—currently not indexed, October 4–December 18 |
| hvactoolshub.com_KeywordReport_2026. 12. 21..csv | Supplementary queries, engine and period unspecified |
| hvactoolshub.com_PageTrafficReport_2026. 12. 21..csv | Supplementary pages, engine and period unspecified |
| 보고서_개요.csv | GA4, November 23–December 20 |

## Search and indexing

- GSC Web **23 impressions, 0 clicks, 0% CTR, 20.13 average position** (Home row confirmed by 463/23 rounded daily weighting). December 13–19: **1/0**, preceding December 6–12: **2/0**; December 8 review reported 3/0 for November 29–December 5. Rolling 20→23 impressions is a different period, not matched-week growth.
- Five exported query rows vs three: air-to-air heat exchanger 2 impressions at 2.0, heat flow rate 2 at 28.5, HVAC takeoff 2 at 59.5, new observed HVAC rule of thumb 1 at 50 and HVAC calculation formula 1 at 64. Home remains the only exported GSC page row. US 20, Mexico/Singapore/Indonesia one each, desktop 21/mobile 2. Low counts do not establish a viable new cluster or explain exclusion.
- **47 Crawled and 38 Discovered**, unchanged through December 18 (also unchanged versus December 4). 85 distinct detail URLs are in the 86-URL sitemap, with no overlap and only Home outside the two exported cohorts. CFM per Square Foot and BTU Formula retain November 20/16 last-crawl dates. No new total indexed count, authenticated URL Inspection, Google-selected canonical, manual-action or host crawl history. No recovery claim or bulk rewrite/request-indexing action. See [Google's Page indexing report help](https://support.google.com/webmasters/answer/7440203?hl=en) for the distinction between status and diagnosed access defect.
- Supplementary pages: **60 rows / 1,576 impressions / 37 clicks** (previous 62 / 1,357 / 32). CFM definition 231/1 (217/1), Duct Area 216/2 (188/2), Belt Guide 141/2 (120/2), ACH Guide 140/2 (92/1), BTU definition 125/0 (127/0), Motor Sheave 69/6 (57/5), Fan Pulley 59/3 (58/3), Fan Law 34/2 (31/2), Subcooling 20/2 (10/2).
- Supplementary keywords: **756 rows / 1,121 impressions / 37 clicks** (previous 681 / 999 / 32). Adjustable sheave 22/0 at 1.5, round duct velocity 11/0, CFM definition 9/0, equivalent duct diameter 7/0, minimum driven sheave/BHP main variant 6/1. Subcooling definition variants 5/0 and 3/0, plus temperature conversion and small inverse-question signals. Unknown windows and engines: neither report is treated as Google organic or added to GSC.
- GA4 November 23–December 20: **251 active / 250 new**, 8.83 seconds average engagement, 917 events (previous 216/214, 10.16s, 824). Direct 233 users/235 sessions; Bing organic 12/19, DuckDuckGo 1/2, Yahoo 1/1, Twelve.Tools 1/1. Google organic row not listed; no claim of confirmed zero. Singapore 126/Ashburn 7 and overlapping windows/QA prevent attributing increases to Google or identifying bots.

## Technical health, reproduction and decision hierarchy

- Sampled CFM per Square Foot, BTU Formula, Fan Law, Home, Tool and sitemap/robots return HTTP 200; correct sampled self-canonicals and no X-Robots-Tag observed. Earlier static discovery correction retained. No new verified Googlebot-specific failure; exclusion figures alone do not diagnose a site-side cause.
- Public Psychrometric Calculator baseline: 24°C, 50% RH, 101.325 kPa yields dew 12.94°C, ratio 9.28 g/kg, enthalpy 47.76 kJ/kg and approximate wet bulb 17°C. Clearing dry bulb then Calculate produced an ordinary ready result for 0°C, including dew −9.2°C, ratio 1.88 g/kg, enthalpy 4.7 kJ/kg and wet bulb −2.89°C; actual clipboard contained these values. Clearing dry bulb then selecting IP automatically populated 32°F. Healthy public Heat Pump control returned 18.76 kWh / 2.81 cost and cleared outputs on empty rate.
- Root cause: no required input constraint and `Number('')` in calculation and conversion. Converted invalid fields could appear valid. Scope is the dedicated Psychrometrics page and asset. Added required controls and validated complete finite values against existing dry-bulb/pressure limits and the existing RH minimum 0.1%; unit change converts only individually valid readings and clears invalid or missing dimensional values for re-entry. A real 0°C remains valid. Rounded conversions of valid readings are bounded to the equivalent existing range to avoid rejecting exact boundary values by unit-rounding error. Existing equations and UI left intact. Conversion reference: [NIST SI temperature](https://www.nist.gov/pml/owm/si-units-temperature) and [NIST SP 811](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication811e2008.pdf#page=78). No revised wet-bulb approximation or engineering limits.
- Existing opportunities: last week's inverse Fan Law mode retained; no new distinct gap established from the same query. ACH supply/exhaust questions already covered by the strengthened guide. Subcooling inversion/temperature-difference signals warrant later targeted investigation rather than claiming a missing feature without verification. No candidate scoring or broad 40-family exploration claimed: Priority A confirmed defect takes precedence. Prior exclusion decisions and completed clusters unchanged.

## Local QA and changed files

- Tool and dedicated JS, Home Latest (new entry for an existing URL), two sitemap dates, new regression fixture. No URL added/deleted, no CSS/shared layout/Copy/Print/analytics/contact/badges/robots/llms/generator change.
- **4,170 assertions pass**, including 212 new Psychrometric cases covering required/empty, valid zero, finite/range, exact bounds in both unit systems, conversion across those boundaries, reset and date/discovery. **108 HTML, 86 sitemap URLs, 1,226 local targets, 14 JS syntax checks**, no detected static errors; all 86 maintained URLs reachable from Home within two links without JS. Inventory remains 30 Tools, 25 Guides, 10 Compare, 12 Reference, four hubs, Home and four information pages.
- Actual local browser: correct original default output, blank result blocked, clipboard unchanged on invalid Copy, invalid Print no call, blank stays blank on IP switch, valid 0°C→32°F and IP result, 70 kPa boundary, Reset. Local valid print intercept confirmed current IP inputs/results, no form controls, one print invocation. No native preview/PDF/physical print inspected. 390/768/900/1024/1280/1440 actual rendering, geometry and mobile screenshot: no overflow or console errors.

## Public deployment and acceptance

- Application commit `ed45a8f2cf54cf0c17afe33460c95978a784b7ee` pushed to main. [GitHub Pages run 50744715709](https://github.com/canghun13/hvactoolshub/actions/runs/50744715709) completed successfully. Public Home, Tool, versioned JS and sitemap return 200 and match local files with line endings normalized. HTTP redirects to HTTPS apex. Protected Home footer/badge compared unchanged.
- Actual public browser confirmed new version, default benchmark, missing input clearing, clipboard unchanged on invalid Copy, invalid Print message, blank stays blank after IP change, valid zero conversion and ready result, Reset pending; no console errors. Current public Tool and Home checked 390/768/900/1024/1280/1440, including actual screenshot, visible controls/results and Latest card bounds, no horizontal overflow. Corrected Tool is first on Latest. Valid Print summary verified locally only with the same shared code. Closure commit records report and handover, with final actual remote equality checked after push.

## Next state

1. Inspect exact CFM per Square Foot, BTU Formula and Fan Law URLs in GSC if fresh Inspection results become available.
2. Compare the next two matched seven-day GSC periods and track the excluded cohorts, without interpreting aggregate Direct traffic as organic.
3. Revisit existing Subcooling queries and previously completed workflow boundaries next time no higher-priority technical error is reproduced.
