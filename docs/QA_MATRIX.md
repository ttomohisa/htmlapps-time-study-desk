# QA matrix — v1.0.5

See [APP_SPEC.md](../APP_SPEC.md), section 17 for acceptance criteria and [QA results](QA_RESULTS.md) for the versions and environments actually tested.

| Area | v1.0.5 checks | Evidence |
|---|---|---|
| AC08–10 / AC15 | At 390 px, check F1 cycle 3 interruption (15.0 s) and F3 cycle 4 unobserved time (5.0 s), plain zero totals and the partially recorded step (4.0 s). Check both languages, detached ranges and paused seeks with video connected. | `results.spec.mjs`, `exceptions.spec.mjs`, `evidence-review.spec.mjs` |
| AC04 / AC23 | After starting at 320 and 390 px, seek by seconds, step back 0.1 s, mute and change volume. Check both primary buttons above the tabs with the menu collapsed, including at 320 × 568. | `mobile.spec.mjs`, `exact-seek.spec.mjs`, `first-measurement.spec.mjs` |
| AC24 | Check all three dialog close targets at 390 and 1360 px, keyboard dismissal, focus return and access to the end of Help. | `accessibility.spec.mjs`, `scripts/mobile-layout.browser.cjs` |
| AC15–22 / AC25–27 | Reopen prior schema-1 files, verify exports, source changes, recovery, offline operation and no runtime network requests. | Repository build, unit tests and Chromium suite |
| AC30 | Compare the app version, Help, READMEs, screenshots, save format and recorded scope. | Generated HTML, screenshots and version tests |

Physical Android and iPhone workflows (AC29), on-screen keyboards, screen readers, Safari and 8 GiB video playback remain unverified. The earlier desktop results below apply to their own builds.

## v1.0.2 baseline

| Area | v1.0.2 evidence | Remaining work at that release |
|---|---|---|
| AC01–02 | Shell/media and actual-source tests, Windows Chrome, Edge and Playwright Firefox, generated MP4 files up to about 2 GiB on PC | Safari and mobile devices |
| AC03–07 / AC13 | Integer media time, repeated cycles, immutable procedures, reversible shared-boundary/interval editing | Real-device timing observations |
| AC08–10 | Fixed F1–F5 summaries: interruption, not-performed, partial observation, incomplete and reasoned exclusion with explicit denominators | Retained regression |
| AC11 / AC14 | Repeated occurrences contribute to one step value per cycle. Time table, statistics, per-cycle evidence and CSV agree across page changes | Device review of large result sets |
| AC12 | Video-end/incomplete rules retained; no automatic completion | Real-device background workflow |
| AC15 evidence | Result numbers open exact saved ranges; detached analysis keeps results readable; reconnect gates playback | Real-device file picker/reconnect |
| AC16–18 | Strict import/source match plus IndexedDB unavailable/disabled/clear/conflict paths | Real browser storage policies / mobile |
| AC19–21 | All CSVs in Excel for Windows in both languages, blank vs zero, states/reasons, UTF-8 BOM/CRLF/quoted cells, edited/sanitized names, one-file downloads and failure handoff | Other spreadsheet applications and regional settings |
| AC22 / AC26 / AC27 | Runtime network-attempt, CSP, standalone and source-lifecycle regressions. Cloudflare HTTPS preview on three Windows browsers and offline restart on macOS WebKit | Final public URLs and physical phones |
| AC23–24 partial | 320+ widths, short-phone primary controls, 200%-equivalent zoom, keyboard focus, help, both languages | Actual phone keyboards and screen readers |
| AC25 | PowerShell build, root and both offline variants, six desktop browser runs with restart and reconnect | Device-specific storage and downloads |
| AC28–29 | 50 steps, 1,000 cycles, 10,000 spans. Three cycles, save and restore on PC with ~2 GiB and ~500 MiB videos | Android and iPhone hardware including the ~500 MiB file |
| AC30 | Current English and Japanese README, help, version information and Chromium screenshots | Check public distribution against the shipped build |

Record the exact OS/browser, variant, URL scheme and commit for each canonical test run. Do not substitute generated-file existence or viewport emulation for successful browser/real-device execution.
