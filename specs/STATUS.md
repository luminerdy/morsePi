# Product Requirement Status

Tracks how far the **current code** satisfies the spec, including open rebuild
targets. This file is updated on each re-review; requirement
files only carry *(Delta: …)* notes, not status history.

- **Baseline review:** `33df851` (2026-07-02)
- **Latest legacy-code re-review:** Project completeness and hardening review
  (2026-09-07)
- **Spec package location:** root `specs/`

## Changes landed since baseline

- 2026-11-30: Added bounded browser profile recovery, Admin Repair Screen,
  scoped IoT repair action, ten-second browser stability checks, and safe
  health telemetry. Full remote fault rehearsal and a dedicated health view
  remain rollout follow-ups; telemetry is not proof of current connectivity.

- 2026-11-28: Isolate unreadable individual messages during listing while keeping
  direct reads/updates fail-closed; Admin recovery warning and preserved evidence.
  Automated cloud recovery is intentionally not implemented.

- 2026-09-17: Listen now shares the six-choice interface and selection rule,
  weighted by Listen's own strength. Audio behavior remains unchanged.

- 2026-09-15: Read offers six active-letter choices without typed input. Similar
  patterns plus randomized weakness-weighted alternatives; Listen unchanged.
  Verified full 333-test suite and 800x480 touch layout.

2026-09-08 privacy review: live data/ is untracked, but public identity cleanup
is incomplete. Removed historical screenshot PNGs and unused portrait concepts
from main; older commits and release branches retain prior copies. Remote private
registry migration lacks current backup evidence. Public fallback identities and
active installer artwork remain pending a compatibility-safe cleanup. This is
not a claim that the public repository is fully anonymized.

2026-09-08 package organization: implementation and browser assets now live under
morsepi/ with domain folders. Root launcher/import bridges preserve deployed
updater compatibility. Data paths and schemas are unchanged; cloud packaging
uses package dependencies. This does not complete the proposed route/service
decomposition or change the application's concurrency model.
TEST-030 and the full suite pass: 322 tests without skips; main/release CI pass.
Pappy's old updater installed f5e29fb and serves packaged pages/assets. Remote
package jobs are queued; root bridges remain until updater adoption is confirmed.

2026-09-08 product-documentation transition: audience navigation, product README,
roadmap, changelog, contribution guide, and manual release policy are present.
Existing guide paths remain stable. Rebuild-only sequencing is labeled; no
requirement is marked implemented merely because documentation was reorganized.
Numbered releases and automated release publishing remain future work.

2026-09-08 storage block: DR-024/TEST-029 add flushed atomic core writes,
quarantine without silent defaulting, a cross-process app/sync transaction,
final re-reading of attempts after download, and receipt merges against current
local messages. NFR-006 remains partial for full multi-file recovery and the
remaining standalone maintenance scripts; the app remains single-process.
Verification: 317 tests pass without skips; main 07f1ead and release/pi
6e64aed passed GitHub CI. Pappy installed 6e64aed through the normal updater
and serves HTTP 200 with app/browser active. Both remote storage jobs remain
queued. A transient invalid-profile read blocked the first old-code migration;
checks and retry succeeded without repair. Migration exclusion and consistent
pre-update backups remain part of the updater hardening track.

2026-09-08: SEC-001/AC-003 and SEC-003 are now implemented: signed browser-bound
tokens cover all unsafe HTTP methods; forms and JSON clients submit tokens;
five failures cause a durable 15-minute PIN lockout. TEST-028 includes all
legacy POST routes plus adversarial token and restart/expiry/corruption checks.
The full local suite passes 306 tests with no skips. Production missing-PIN
startup logging and admin-screen guidance complete SEC-002's fail-closed UX.
Main 6160eba and release/pi 5386847 both passed GitHub CI. Pappy's protected
updater installed 5386847 and reports active app/browser and successful health
checks; live form submission and token-free POST rejection were verified.
Remote station jobs are queued, so their deployment is not yet confirmed.

| Change | Commits | Spec impact |
|---|---|---|
| First project-review hardening block | main `080d344` + `14e0cb0`; release/pi `76fc286` + `15591e1`; Pappy canary 2026-09-07 | SEC-002/API-003/API-017/API-025/AC-004/AC-041/FR-033/DR-006/TEST-026/TEST-027 — all adult report pages now share the bounded admin session; deployed units fail closed without a configured PIN; verified v2 backups include station identity and private registry with per-file checksums; CI covers both development and deployed branches and rejects skipped tests. Pappy passed service/route checks plus a 37-file backup and temporary restore identity comparison. |
| Input caps: 16 KB request body (`MAX_CONTENT_LENGTH`), message ≤ 160, Morse ≤ 600, answer ≤ 20, word ≤ 20, student name ≤ 40 chars | `7818254` | FR-012, SEC-004 — largely met (see note 1) |
| All `next` redirects routed through `safe_next_url()`, with tests | `7818254` | SEC-005 — **met**; AC-005 passes |
| Unlock table unified: `letter_unlock_groups` in `app.py` now generates steps + letter list | `7818254` | FR-022 — partial (duplicate `LETTER_UNLOCKS` remains in `practice_progress.py`) |
| Update channel: default branch now `release/pi`; pre-restart tests; post-restart HTTP health check; rollback on test/health failure | `5e835d3` + live Pappy verification 2026-08-21 | FR-035, SEC-010 — mostly met; signed tags/releases remain open; rollback was proven when the first Warm-Up release failed Pi tests and restored the previous commit |
| Truthful hardened updater and IoT verification | `28934a8`...`4aa22f5` + live Pappy verification 2026-08-29 | FR-035/FR-058/API-027/AC-031/TEST-019 — update lock, preserved dirty patch, nonzero blocked/rollback results, commit verification, self-refreshing update services, sanitized cloud/Admin status, and read-only remote diagnostics implemented after Astrid/Liara exposed a false-success dirty-checkout skip; live rollback and expected-commit IoT success are proven |
| `app.run(..., threaded=False)` | `7818254` | NFR-004 — mitigated by serializing requests; global-state root cause remains |
| `scripts/check_dependencies.py` (manual required/optional binary + module check) | `7818254` | TR-008 — partial (manual script, not startup detection) |
| Rhythm timing summaries per attempt + `/admin/rhythm` trends page; timing events capped at 240 | `674fdd8` | New scope — now FR-036/FR-037, API-017, AC-013 |
| Learn-mode score display fix; screenshots; doc updates | `89f73eb` etc. | No spec impact |
| Touch System recovery page with Wi-Fi/IP status, on-screen keyboard availability/launch, admin-PIN-gated app update, Wi-Fi restart, and admin-PIN-gated kiosk exit | after `3f20d03` | FR-038, API-018, AC-014 — met in legacy |
| Silent touch keypad for admin PIN entry | 2026-08-03 working tree | FR-038, AC-014 — touch admin actions can be unlocked without a physical keyboard and without speaker/LED feedback |
| Local admin PIN reset helper | 2026-08-03 working tree | FR-038, AC-014 — adult can reset the station PIN with a config backup and no JSON hand-editing |
| Kid-facing safe shutdown flow | 2026-08-03 working tree | FR-038, API-024, AC-014 — students can safely power off from the touch menu after a confirmation page |
| Touch speaker volume presets | 2026-08-03 working tree | FR-011 — parent-friendly Mute/Quiet/Normal/Loud controls are available from the touch Timing screen, require the adult PIN when configured, and persist in `data/volume_settings.json` |
| Touch settings PIN recovery | 2026-08-07 working tree | FR-011, AC-028 — a missing or invalid PIN returns volume/timing actions to the usable Timing screen with a visible instruction instead of trapping the kiosk on a plain 403 page |
| Touch operator roster management | 2026-08-07 working tree | FR-024, API-026, AC-029 — Admin System can add or hide local family operators with touch controls and an admin PIN while preserving student data |
| Read-only station progress snapshots | 2026-08-03 working tree | FR-034, DR-017 — daily backup service now also writes/uploads `morsepi-progress-snapshot-v1` to the station snapshot prefix for family visibility; no cross-station merge yet |
| Read-only family progress view | 2026-08-03 working tree | DR-018, API-025 — `scripts/family_progress.py` combines latest station snapshots into `data/family_progress/latest.json`; `/admin/family` shows the latest student source and unavailable station snapshots without writing student data |
| Student progress sync design, attempt IDs, dry-run report, full-sync path, and guarded timer foundation | 2026-08-26 | FR-054, DR-019 — guarded full sync now recovers a lock abandoned by power loss or older than two hours while preserving active-owner exclusion. Live Pappy recovery uploaded 907 missing attempts, rebuilt 1,192 practice plus 239 Words and 177 bonus attempts, created a pre-merge backup, and cleared the lock; batch upload remains a performance follow-up. |
| Local family Morse messaging with shared-letter validation, word-tile/whole-word keyer composition, review, playback, inbox, guided decoding, effort, and badges | 2026-08-02 working tree | FR-039...FR-046 — met for Phase 7A; FR-047...FR-050 remain partial pending cross-station transport |
| Message Word Bank and word-level draft editing | 2026-09-05 working tree | FR-041/FR-042/AC-015 — composer links to a scrollable shared Word Bank, Words practice links to `Words I Know`, word tiles show ready/new/tried/done status, and useful message-only words such as `I` do not inflate scored Words totals. Draft words are selectable and can be replaced, removed, or moved without clearing the draft. |
| Durable S3/Lambda message routing, station sync worker, remote receipts, and three-station rehearsal | `29a665d`; Campbell recovery `8ab0307` | FR-047...FR-050, FR-052, FR-053, API-023, and AC-018...AC-020/AC-023 — routing is implemented; Pappy and Astrid/Liara are enabled. Campbell's disabled flag prevented two local sends from reaching S3; fixed update and `enable-message-sync` Jobs are durably queued for its next boot so the saved outbox can be recovered. |
| Project and AWS architecture diagrams | 2026-08-08 working tree | DOC-03 — updated for the current three-station system, deployed S3/Lambda message routing, progress sync, AWS IoT Jobs remote update path, trust boundaries, rollout status, and optional Systems Manager support |
| Station boot splash branding | 2026-08-06 working tree | NFR-018 — static 800x480 boot splash asset and reversible Plymouth `pix` installer added; live reboot verification remains open |
| Student sync learning-state rebuild | 2026-08-06 working tree | FR-054/DR-019 — rebuild now treats completed learning groups as earned once historical attempts crossed the gate, while current skill strength may still regress for coaching |
| App learning-gate display after sync | 2026-08-06 working tree | FR-022/FR-051 — Daily/Progress active-letter calculation now keeps earlier earned groups active when a later learning group exists, preventing Words from relocking after sync-derived strength changes |
| Words feedback color state | 2026-08-06 working tree | UX polish — Words correct feedback now uses a steady green success wash for the existing feedback duration; incorrect feedback uses a steady amber needs-work wash |
| Admin System sync status wording | 2026-08-07 working tree | FR-038/FR-054 — touch System page now presents sync as Last Sync plus friendly job/timer labels and falls back to the attempt-sync report instead of showing an unhelpful unknown state |
| Admin System 800x480 layout polish | 2026-08-07 working tree | AC-014/UX polish — screen renamed from Adult System to Admin System; status cards use a compact three-column layout with wrapped/clamped text so long network, backup, and system labels do not bleed into neighboring cards; unreported Wi-Fi signal values show as `Signal not reported` instead of `Unknown` |
| Top-of-screen practice result | 2026-08-07 working tree | FR-055/AC-026 — Learn, Send, Read, Listen, Echo, Words, and Bonus Sprint now show bold `Correct!` or `Try Again` in the existing title bar while retaining detailed feedback and the established timing |
| Admin System partial-status compatibility | 2026-08-07 working tree | AC-014 — the Last Sync card uses friendly literal defaults when optional detailed service fields are absent, preventing Pi/Jinja rendering failures in reduced status fixtures |
| Adaptive Words rotation | 2026-08-07 working tree | FR-056/AC-027 — new sessions start with unfinished work, advancement mixes three unfinished Words with two completed reviews, weaker reviews come first, and progress explicitly says `words complete` |
| Attainable Words completion score | 2026-08-07 working tree | FR-056/AC-027 — kid-facing Words and Progress percentages now measure distinct words completed, allowing 42/42 to display 100%; lifetime accuracy remains stored for adult analysis |
| Permanent family student UUIDs | `f3226ae`...`6e0080c` | FR-057/DR-020/SEC-021/AC-030 — canonical UUID registry, compatible profile/attempt/snapshot/message enrichment, backed-up idempotent migration, fail-closed identity checks, and offline updater catch-up are implemented. AWS router, Pappy, and Astrid/Liara are deployed. A live 701-attempt hash/UUID comparison and Pappy-to-Astrid decoded-receipt round trip passed; Campbell/Olivea is pending reconnection. |
| Private family registry transition | `ac07658` | DR-020/SEC-012/SEC-021 - app now prefers ignored `data/family_registry.json`, falls back to tracked `config/family_registry.json`, and migration copies the tracked registry into private station data so real family names/UUIDs can later be removed from public examples without breaking deployed identity checks. |
| AWS IoT Jobs remote update foundation | `22a7589` + `f806498` + live station verification through 2026-09-05 | FR-058/API-027/SEC-022/AC-031/TEST-019 — local polling worker, systemd service/timer, station config examples, least-privilege IoT Jobs policy template, docs, and regression tests are implemented. AWS Things and per-station inline Jobs data-plane policies are provisioned for all three station IDs. Pappy, Astrid/Liara, and Campbell/Olivea have completed the hardened recovery/update path; continued remote soak remains operational work. |
| Remote maintenance cost guardrail | 2026-08-08 working tree | NFR-019/AC-032/TEST-020 — specs now require normal three-station remote maintenance to stay under `$1/month` where practical and require fixed monthly per-device tools such as Systems Manager to be documented as explicit temporary troubleshooting choices before activation. |
| D/U Words catalog expansion | 2026-08-10 `cc41418` + working tree | FR-056/AC-033 — D/U now adds 14 practice words; a student who completed the prior 42-word catalog sees 42/56 words complete (75%) until the new words are practiced. Main is updated; station release rollout remains pending. |
| C/W/H/L Words catalog expansion | 2026-08-10 working tree | FR-056/AC-034 — C/W/H/L now adds 24 practice words; a student who completed the prior 56-word catalog sees 56/80 words complete (70%) until the new words are practiced. Station release rollout remains pending. |
| Warm-Up Review + practice feedback clarity | main `a251bd3`; release/pi `8b0cc7c` | FR-059/AC-035/NFR-017/AC-021 — Daily offers a 10-signal active-letter review after 3+ days away, Practice menu provides a manual Warm-Up button, shows letter plus Morse pattern, rotates learned letters after a readable success pause, keeps reviewing after the 10-signal goal, logs timing/effort attempts, leaves mastery/unlocks/Daily count unchanged, keeps Learning Now higher priority, and keeps raw dot/dash Morse out of bottom-left feedback text. Pappy is deployed on `release/pi` `8b0cc7c` and passed a Pi-local `/touch` health check. |
| Signal Drop learning game | main `f8aa8d7`...`b88181f`; release/pi `a24ed0a`...`ff97d20` | FR-063/NFR-022/DR-021/API-028/AC-038/TEST-023 — Send and Read games use active letters only, weight established/recent/weak review pools, clear duplicate targets, adapt speed within bounds, and log bonus effort without changing mastery or Daily counts. Follow-up releases added reliable physical-key feedback, a taller 800x480 playfield with right-side controls, and persistent red keyed-miss targets that remain available for retry. The current 260-test suite passes; Pappy is deployed beyond these changes through application release `179ae62`. |
| Private family station activity | main `fae38c6`...`1702d37`; release/pi `2151b93`...`3fe47db` | FR-064/DR-023/API-029/SEC-023/AC-040/TEST-025 — confirmed updates, progress uploads, and message milestones publish as privacy-limited duplicate-safe events with offline retry. Pappy's PIN-gated 800x480 dashboard renders its cache immediately and performs one visible nonblocking cloud refresh. All 292 Pi tests pass. |
| Bounded touch admin session | main `7135fa7`; release/pi `b543895` | FR-065/API-030/SEC-024/AC-041/TEST-026 — one PIN unlock authorizes all touch admin areas for a sliding 10-minute session; Exit Admin, student navigation, timeout, and app restart relock it. The opaque cookie contains no PIN. All 290 Pi tests and locked/unlocked 800x480 rehearsals pass; Pappy is live. |
| Balanced carryover progression timing | 2026-09-01 working tree | FR-020/FR-021/DR-022/AC-008/TEST-001 — daily limits count only canonical groups introduced that day; completing an older group does not consume today's allowance. Idempotent legacy-history normalization derives regrouped-set timing from each letter's first introduction and never moves a start forward. Pappy rehearsal backdated `P F Y G` from September 1 to August 28, activated the earned set, left `B V J X` mastery-gated, and the 272-test Pi suite passed. |

**Note 1 (FR-012):** over-limit text is silently **truncated** (`limited_text`),
not rejected; only bodies > 16 KB get a hard 413. The OOM DoS is closed
(Morse capped at 600 chars before synthesis), but FR-012's
"reject, don't truncate" behavior is still open — see AC-002.

## Current legacy requirement status

Legend: ✅ met · 🟡 partial/mitigated · ❌ open · — not applicable to legacy
(rebuild-only requirement).

| Requirement | Status | Notes |
|---|---|---|
| FR-001…FR-011 | ✅ | Volume now includes persisted touch presets behind the adult PIN |
| FR-012 input caps | 🟡 | Caps exist; truncates instead of rejecting |
| FR-013…FR-021, FR-023…FR-034 | ✅ | Implemented in legacy (tiering is for the rebuild) |
| FR-022 single unlock table | 🟡 | Unified in `app.py`; `practice_progress.py:LETTER_UNLOCKS` duplicate remains |
| FR-035 hardened updater | ✅ | `release/pi` branch, serialized requests, dirty-tree patch preservation, truthful nonzero blocks, fast-forward only, pre-restart tests, ending-commit verification, health check, explicit rollback reports, and status/snapshot refresh |
| FR-036/FR-037 rhythm analysis | ✅ | New feature, spec'd retroactively |
| FR-038 touch System recovery | ✅ | `/touch/system` shows local status, keyboard availability, update state, app version/branch, latest backup, latest sync, and a silent touch keypad; `/touch/system/action` gates recovery/update actions behind admin PIN; `/touch/shutdown` provides kid-facing safe shutdown; `scripts/set_admin_pin.py` safely resets the local PIN |
| FR-039...FR-046 family Morse experience | ✅ | Phase 7A local flow implemented in `message_store.py` and `/touch/messages/*` |
| FR-047...FR-050 durable delivery | ✅ | S3 routing, duplicate-safe station download, durable offline storage, and decoded receipts passed the live three-station rehearsal |
| NFR-004 concurrency safety | 🟡 | `threaded=False` serializes requests; module-global state remains, will regress under any threaded server |
| NFR-005 runs off-Pi w/o env vars | ❌ | Still needs `GPIOZERO_PIN_FACTORY=mock` |
| NFR-006 atomic writes | 🟡 | Core app progress/settings/profiles/messages and sync replacements flush then atomically replace; damaged JSON quarantined; cross-process app/sync exclusion. Multi-file recovery and remaining maintenance writers still need work |
| NFR-017 centered Morse display | ✅ | Shared server/browser renderer covers app displays and printable handout while preserving canonical ASCII Morse |
| NFR-019 remote maintenance cost | 🟡 | AWS IoT Jobs path is designed for pennies-per-month normal use and avoids fixed per-device SSM cost; documentation review guardrail added, but ongoing AWS billing observation is still operational work |
| FR-051 mixed Words opening | ✅ | The opening bank interleaves familiar two- and three-letter words; eligibility remains active-letter filtered |
| FR-052 station message sync | ✅ | Ten-minute worker/timer prepared for all three stations; tested live with isolated data; normal sync remains an explicit configuration switch |
| FR-028/DR-015 reset summary cleanup | ✅ | Student reset backs up and removes local and cached family learning summaries so old cloud eligibility cannot restore unlocked letters |
| DR-017 read-only progress snapshots | ✅ | `scripts/progress_snapshot.py` writes a safe station snapshot and the daily backup service uploads it; two-way student data merge remains future work |
| DR-018 family progress view | ✅ | Read-only local family progress file and `/admin/family` view implemented; live cross-station completeness depends on Pappy's AWS credential being allowed to read station snapshot objects |
| FR-054/DR-019 student progress sync | 🟡 | Merge strategy, immutable attempts, dry-run/upload/full-sync paths, backup/merge/rebuild, status, timer, and power-loss-safe stale-lock recovery are implemented; multi-station timer soak still needs observation after deployed stations reconnect |
| FR-053 cloud message router | ✅ | Narrow-role Lambda and three S3 notifications deployed in `us-east-1`; live routing and receipts verified |
| FR-055 prominent practice result | ✅ | Shared title-bar result is covered across all touch practice modes without changing page height or scoring |
| FR-056 adaptive attainable Words | ✅ | Unfinished/review cadence and distinct-word completion score are implemented and covered |
| FR-057/DR-020/SEC-021 permanent identity | ✅ | Canonical family UUIDs, compatibility aliases, private registry preference with tracked fallback, idempotent migration, Guest exclusion, and fail-closed mismatch checks are implemented and live-rehearsed |
| FR-058/API-027/SEC-022 remote update Jobs | 🟡 | Local worker, timer, AWS Things/policies, truthful local-report verification, optional expected-commit check, and read-only diagnostics are implemented. All three stations have completed a hardened recovery/update path; continued remote soak and signed release verification remain open. |
| FR-059 Warm-Up Review | ✅ | Daily-driven or manually started 10-signal review; logs review-only attempts for effort/rhythm while leaving mastery, unlock gates, and Daily count unchanged |
| FR-061 idle Morse screensaver | ✅ | 5-second Morse-only recall plus 3-second answer reveal is implemented and tested; sound, LED, movement, and wake behavior are unchanged |
| FR-062 browser supervision | ✅ | Supervised service, readiness-aware launcher, idempotent/self-healing installer, update integration, intentional kiosk exit, status reporting, docs, and contract tests are implemented; Pappy live crash recovery and reboot checks pass at `57c8b63` |
| FR-063 Signal Drop | ✅ | Active-letter-only Send/Read game, weighted reinforcement, duplicate clearing, adaptive speed, review return, touch/keyer input, and bonus-only attempt logging are implemented and tested at 800x480 |
| FR-064 family station activity | ✅ | Durable privacy-limited publishing, offline retry, Pappy-only history, station check-ins, filters, partial-cache preservation, immediate cached display, and single-flight background refresh are implemented |
| FR-065 bounded touch admin session | ✅ | One server-owned session covers System, Activity, Operators, Timing, Volume, and actions; 10-minute idle, Exit Admin, student navigation, and restart all relock |
| SEC-023 family activity scope | ✅ | Each station writes only its own event prefix; Pappy alone reads exact approved activity/status paths through a dedicated reader group; no delete grant is present |
| SEC-024 admin session secrecy | ✅ | Opaque random `HttpOnly`, `SameSite=Lax` cookie; PIN never enters the cookie, URL, page markup, hidden fields, or browser storage |
| SEC-001 CSRF | ✅ | Signed browser-bound tokens required on all unsafe HTTP methods, including forms and JSON requests |
| SEC-002/003 mandatory PIN + lockout | ✅ | Deployed units fail closed without PIN; visible setup guidance; five failures in 15 minutes cause a persistent 15-minute authentication lockout; direct development retains optional PIN |
| SEC-004 input validation | 🟡 | See FR-012 note |
| SEC-005 safe redirects | ✅ | Fixed + tested at `7818254` |
| SEC-006 production WSGI | ❌ | Flask dev server (now single-threaded) |
| SEC-007 systemd sandboxing | ❌ | No hardening directives |
| SEC-009 subprocess hygiene | ✅ | Arg arrays, no shell (was already true) |
| SEC-010 update trust | 🟡 | Pinned `release/pi`, test/health rollback; no signed release/tag verification yet |
| SEC-013 cookie flags | 🟡 | `SameSite=Lax` set; `HttpOnly` not set |
| SEC-014/015, TR-011 | ❌ | No secret scan, pip-audit, lint, or dependency automation in CI |
| TR-002 package layout | ❌ | `app.py` is still a ~6,000-line monolith |
| TR-008 binary detection | 🟡 | Manual `check_dependencies.py`; not run at app startup |
| API-003/API-017/API-025 adult report gate | ✅ | Session Recovery, Rhythm Trends, and Family Progress all require the bounded admin session when a PIN is configured; deployed units fail closed if PIN configuration is missing |
| API-018 touch system recovery action | ✅ | Implemented as `/touch/system/action` |
| API-019...API-022 family Morse messages | 🟡 | Equivalent server-validated touch form routes exist; the rebuild's versioned JSON API contract remains open |
| API-023 cross-station sync | ✅ | Versioned S3 object contract and station worker implemented and live-rehearsed |
| API-026 touch operator roster | ✅ | PIN-gated configured-family roster selection is implemented and covered at 800x480 |
| API-029 family activity touch view | ✅ | Protected by the bounded touch admin session; renders cache immediately and exposes only non-renewing refresh state while one cloud refresh runs |
| API-030 touch admin session | ✅ | Unlock uses an approved local next-route allowlist; Exit Admin revokes the server token; protected actions fail closed after expiry |

## Current acceptance status

| AC | Baseline | Now | Notes |
|---|---|---|---|
| AC-001 concurrency | ❌ | 🟡 | Passes only because server is single-threaded; root cause open |
| AC-002 oversize → 413 | ❌ | 🟡 | OOM closed by truncation; 413-rejection semantics still fail |
| AC-003 CSRF | ❌ | ✅ | All legacy POST routes reject missing tokens; forged/other-browser tokens rejected |
| AC-004 mandatory PIN + lockout | ❌ | ✅ | Production missing-PIN gate/guidance and durable 15-minute lockout; logs omit PIN values |
| AC-005 external redirect rejected | ❌ | ✅ | Covered by new legacy tests |
| AC-006…AC-012 | n/a | n/a | Rebuild-phase criteria |
| AC-013 rhythm scoring | — | ✅ | Covered by `tests/test_practice_attempts.py` |
| AC-014 touch System recovery | — | ✅ | Covered by `tests/test_routes.py` |
| AC-015 compose/review/send | — | ✅ | Route tests plus 800x480 browser rehearsal on the Pappy station |
| AC-016 hidden decode/hints | — | ✅ | Route tests verify progressive reveal and effort events |
| AC-017 guest/security rules | — | ✅ | Guest rejection and server-side tamper revalidation covered |
| AC-018...AC-020 cross-station delivery | — | ✅ | Unit replay/tamper tests plus live Pappy-to-Astrid delivery and decoded receipt |
| AC-021 centered Morse geometry | — | ✅ | Unit/template tests plus 800x480 geometry measurement and two-page PDF inspection |
| AC-022 mixed Words sequence | — | ✅ | Curriculum regression verifies 42 eligible words with `NOT` and `MOM` in the first six |
| AC-023 three-station cloud delivery | — | ✅ | Intended Pappy and Astrid/Liara stations received one copy; Campbell/Olivea received none; receipt returned to sender |
| AC-024 Words rhythm coach | — | ✅ | Compact target/yours rhythm feedback is implemented and route-tested |
| AC-025 Daily Words mission | — | ✅ | Daily requires three correct Words attempts after unlock before advancing |
| AC-026 prominent practice result | — | ✅ | All seven touch practice activities share the title-bar result region |
| AC-027 adaptive Words rotation | — | ✅ | Unfinished/review cadence and attainable completion are unit- and route-tested |
| AC-028 touch settings PIN recovery | — | ✅ | Invalid settings PINs return to a usable 800x480 Timing screen |
| AC-029 touch operator roster | — | ✅ | PIN, validation, backup, preservation, and picker behavior are route-tested |
| AC-030 permanent student identity | — | ✅ | Registry/migration fixtures pass; 701 live attempts matched hashes and UUIDs, and a UUID-bearing message completed decoded receipt delivery |
| AC-031 remote update Jobs | — | ✅ | Fake Jobs tests cover success, missing/blocked reports, expected-commit mismatch, fixed diagnostics, and unknown actions. Pappy live rehearsals proved rollback on failed checks; live expected-commit IoT Jobs then proved both `already-current` at `4aa22f5` and a real fast-forward update from `4aa22f5` to `e7f996b` |
| AC-032 remote maintenance cost guardrail | — | 🟡 | Spec guardrail added; keep reviewing AWS docs/billing before activating any fixed monthly remote-admin service |
| AC-033 D/U Words expansion | — | ✅ | Regression fixture covers 42/56 completion after D/U unlock; Pappy live page verified 42/56 after release update |
| AC-034 C/W/H/L Words expansion | — | 🟡 | Regression fixture covers 56/80 completion after C/W/H/L unlock; release branch and Pappy contain the word pack, but live student unlock verification remains future testing |
| AC-035 Warm-Up Review | — | ✅ | Route tests cover stale-practice recommendation, manual Practice-menu entry point, visible Morse review prompt, learned-letter rotation, 10-signal completion without forced exit, review-only attempt logging, and unchanged mastery progress; Pappy release suite passed 232 tests |
| AC-036 idle Morse screensaver | — | ✅ | The current 260-test suite and live Pappy checks pass: cyan Morse-only recall for 5 seconds, delayed yellow answer reveal for 3 seconds, no answer pixels at new-cycle boundaries, reserved stable answer space, random movement, and physical-keyer/touch wake verification. Pappy is deployed through application release `179ae62`. |
| AC-037 browser supervision | — | ✅ | Pappy forced Chromium exit recovered in 6 seconds with unchanged app PID/student data and one kiosk; intentional exit stayed stopped, two installer runs remained idempotent, status reported active browser health, and cold reboot returned to the operator picker with zero failed user services |
| AC-038 Signal Drop | — | ✅ | Route/selector tests, an 800x480 browser rehearsal, and live Pappy testing cover known-letter boundaries, weighted recent-letter selection, server validation, bonus-only logging, Send/Read layout, touch and physical-key answers, adaptive bounds, pause, corrective feedback, persistent red retry targets, and zero page scrolling. Pappy is deployed beyond the final Signal Drop correction through application release `179ae62`. |
| AC-040 family station activity | — | ✅ | Tests cover replay, offline recovery, privacy allowlists, partial cache preservation, publisher checkpoints, immediate cached rendering, single-flight refresh, and status auth. Pappy at `3fe47db` passes 292 tests. |
| AC-041 bounded touch admin session | — | ✅ | Unlock, cookie flags, no-repeat actions, sliding timeout, explicit exit, student-flow relock, safe next targets, and restart invalidation are covered; Pappy passes 290 tests and both entry/unlocked screens fit 800x480 without scrolling. |
