# 04 — Functional Requirements

Tier tags: *(MVP)*, *(V1)*, *(V2)*. *(Delta: …)* marks intentional differences
from the current code (legacy status per requirement is tracked in
[STATUS.md](STATUS.md)). Verification lives in
[10-acceptance-criteria.md](10-acceptance-criteria.md).

## Morse engine

- **FR-001** *(MVP)* The system SHALL convert text to Morse for A–Z, 0–9, and
  `. , ? !` using the ITU table currently in `morse.py`; unsupported
  characters are silently dropped; letters within a word are separated by a
  single space and words by ` / `.
- **FR-002** *(MVP)* The system SHALL decode Morse to text using the same
  table, rendering unknown symbol groups as `?`.
- **FR-003** *(MVP)* Timing SHALL be Farnsworth-style: element dot length =
  `1.2 / character_wpm` seconds; inter-letter gap = 3 × (`1.2 /
  effective_wpm`); inter-word gap = 7 × (`1.2 / effective_wpm`); dash = 3
  dots; intra-letter gap = 1 dot.
- **FR-004** *(MVP)* Timing settings SHALL be clamped: `character_wpm` ∈
  [5, 35] (default 12), `effective_wpm` ∈ [3, character_wpm] (default 6),
  `tone_hz` ∈ [400, 1000] (default 700). Settings persist across restarts.

## Key input

- **FR-005** *(MVP)* A key press/release on the configured GPIO input (default
  GPIO17, pull-up, 30 ms debounce) SHALL be classified as a dot if held
  < 2.5 dot-units, else a dash.
- **FR-006** *(MVP)* A release gap ≥ 0.80 s SHALL end the current letter; a
  gap ≥ 1.50 s SHALL insert a word break.
- **FR-007** *(MVP)* While the key is held, the station SHALL emit a
  continuous sidetone at the configured `tone_hz` and light the LED; both
  stop on release.
- **FR-008** *(MVP)* The browser SHALL poll (or subscribe to) the current
  keyed Morse and its live decode, and SHALL be able to clear the key buffer.
- **FR-009** *(MVP)* The spacebar SHALL act as a keyer in the browser with
  identical classification rules, for hardware-free practice.

## Playback

- **FR-010** *(MVP)* The station SHALL play any valid Morse string through the
  USB speaker and LED simultaneously using current timing settings; playback
  SHALL be stoppable mid-stream.
- **FR-011** *(MVP)* Station volume SHALL be adjustable 0–100% (default 35%),
  persist across app restarts, and require admin authorization to change.
  The 7-inch touch UI SHALL expose parent-friendly presets for Mute, Quiet,
  Normal, and Loud without requiring a physical keyboard. If the PIN is
  missing or invalid, volume and timing controls SHALL leave settings
  unchanged and return to the touch Timing screen with a visible instruction;
  they SHALL NOT strand the kiosk on a plain browser error page.
- **FR-012** *(MVP)* Playback input length SHALL be capped: message text
  ≤ 160 characters, Morse ≤ 600 characters after normalization, request body
  ≤ 16 KB (limits adopted from the legacy hardening at `7818254`). Over-limit
  requests SHALL be rejected with a clear error, not truncated silently.
  *(Delta: legacy caps these values but silently truncates; only the 16 KB
  body limit rejects with 413. See AC-002.)*

## Practice

- **FR-013** *(MVP)* Send practice: the system presents a target letter; the
  student keys it; the attempt is correct iff the normalized keyed Morse
  equals the expected Morse. Correctness SHALL be decided server-side.
- **FR-014** *(MVP)* Listen practice: the system plays a letter; the student
  picks from multiple choice; correctness decided server-side; answers
  normalized to one uppercase character.
- **FR-015** *(MVP)* Target selection SHALL be weighted toward weak letters
  (low strength/accuracy) rather than uniform random.
- **FR-016** *(V1)* Read practice: show Morse, student identifies the letter.
  Echo practice: play Morse, student keys it back. Learn mode: guided
  introduce-then-reinforce flow for new letters.
- **FR-017** *(MVP)* Every attempt SHALL be recorded with: mode, target,
  expected/actual Morse or answer, correctness, timing settings in effect,
  key timing events, station id, session id, student id, UTC timestamp.
- **FR-018** *(V1)* Attempts on letters outside the student's active set SHALL
  be recorded as ignored and not affect progress.

## Curriculum & progression *(V1)*

- **FR-019** New letters unlock in fixed groups in this order:
  (E,T,A,N,I,M start) → S,O → R,K → D,U → C,W,H,L → P,F,Y,G → B,V,J,X → Q,Z →
  1–5 → 6–0, each gated at 100% of the prior group's mastery threshold.
- **FR-020** A newly introduced letter SHALL require, before counting toward
  the next unlock: ≥ 10 Learn attempts, strength ≥ 70, a rest period ≥ 3 h,
  and (once words unlock) ≥ 5 correct word attempts.
- **FR-021** At most 2 genuinely new letter groups SHALL be introduced per
  local calendar day. Completing a group on a later day SHALL NOT consume that
  later day's allowance; the three-hour rest and daily introduction count begin
  when the letters first appear. Migrated or regrouped curriculum history SHALL
  preserve each letter's original introduction time so familiar carryover work
  is not treated as a new group.
- **FR-022** The unlock table SHALL exist in exactly one module consumed by
  all features. *(Delta: `7818254` unified the table within `app.py`
  (`letter_unlock_groups` now generates steps and the letter list), but a
  second table `LETTER_UNLOCKS` still lives in `practice_progress.py`.)*
- **FR-051** Once Words unlocks, its opening sequence SHALL mix familiar
  two-letter and three-letter words instead of exhausting all two-letter words
  first. The first six prompts SHALL include at least two three-letter words,
  while every prompt remains limited to the student's active letters.

## Students & sessions *(V1)*

- **FR-023** The station SHALL support multiple named student profiles with
  fully isolated progress, learning state, and attempt logs; active student
  selected via cookie (1-year lifetime); student IDs are slugs `[a-z0-9-]`.
- **FR-024** A station config MAY define a fixed roster; when set, only
  rostered students are selectable and self-serve student creation is
  disabled unless explicitly enabled. The touch Admin System SHALL provide a
  PIN-protected Manage Operators page where an adult can toggle local operators
  from the configured `family_students` directory without a keyboard. Saving
  SHALL preserve unrelated station settings and all student data, SHALL keep
  the disposable Guest behavior unchanged, and SHALL reject an empty named
  roster.
- **FR-025** A guest profile MAY be enabled; guest attempts are flagged
  disposable and excluded from messaging features.
- **FR-026** Each browser session SHALL carry a 32-hex session ID cookie
  (12 h lifetime) attached to every attempt record, enabling later
  reattribution.
- **FR-027** *(V2)* An admin SHALL be able to move all attempts of a session
  to another student or discard them, with a pre-operation backup.
- **FR-028** *(V2)* Resetting a student SHALL back up all their files to a
  timestamped directory before deletion. This SHALL include local and cached
  cloud learning summaries so a reset student cannot regain old active letters
  from message eligibility data.

## Missions & motivation

- **FR-029** *(V1)* Daily Mission: 20 attempts in a day completes the
  signal-practice portion of the mission. Once Words is unlocked, Daily Mission
  SHALL also require at least 3 correct Words attempts that day before the
  mission is considered complete. Completion triggers a one-time celebration
  (station plays `...-` and flashes LED) only when actually complete. The
  recommended Next Step action SHALL use a full-width touch target with its
  label centered. A completed Learning Now set that is still inside its rest
  gate SHALL NOT replace unfinished daily signal practice with an inert Break
  action. While daily signals remain, Daily Mission SHALL recommend a real
  practice mode using familiar active letters and explain that the new letters
  are resting. When all required daily work is complete and only a rest gate
  remains, the card SHALL say `Practice Complete For Now`, state the remaining
  wait, and provide a functional Menu action rather than a Break button.
- **FR-030** *(V2)* Bonus sprint: after mission completion, an optional
  20-target random round over active letters with accuracy and streak
  scoring, tracked per sprint-session ID.
- **FR-031** *(V1)* Adaptive slowdown: in Listen/Echo, if mode attempts < 10
  or accuracy < 70% (overall or for the target letter), reduce character WPM
  by 2 (floor 8) and effective WPM by 1 (floor 4), and tell the student why.
- **FR-032** *(V2)* Badges and coach recommendations SHALL be pure functions
  of stored attempt/progress data (derivable, never separately stored).

## Operations

- **FR-033** *(MVP)* A backup command SHALL zip profiles, timing and volume
  settings, station configuration, the private family registry when present,
  and all student data with a manifest (format id, station id, UTC created
  time, file path, byte size, and SHA-256 checksum), keep the newest N archives
  (default 30), and support verified restore into a target directory. AWS
  credentials and device certificates SHALL be re-provisioned separately.
- **FR-034** *(V2)* When configured, backups and a status document SHALL
  upload to `s3://<bucket>/stations/<station-id>/{backups,status,snapshots}/`.
- **FR-035** *(V2)* The auto-updater SHALL: pull only from the dedicated
  release branch (`release/pi`); refuse to update if the working tree is
  dirty; preserve a local diagnostic and binary patch before refusing; only
  fast-forward; run the test suite (not merely `py_compile`)
  before restart; restart the service; verify a post-restart health check;
  report starting, target, and ending commits plus a truthful terminal result;
  serialize touch, timer, and IoT requests with one update lock; and roll back
  to the previous commit if tests, migrations, browser setup, or the health
  check fail. A dirty checkout, concurrent update, non-fast-forward release,
  fetch failure, or rollback SHALL return a nonzero result and SHALL NOT be
  reported as a successful update. A successful or already-current run SHALL
  refresh the installed update wrapper and local/IoT update systemd definitions
  from the checked-out release without changing whether their timers are
  enabled. Update reports SHALL contain no credentials or student data.
  *(Delta: legacy now backs up first, preserves dirty-tree
  diagnostics, serializes requests, tests before restart, rolls back on
  test/health failure, verifies ending state, and refreshes status/snapshots;
  signed releases remain open.)*
- **FR-058** *(V2)* A deployed station MAY poll AWS IoT Jobs for adult-issued
  remote maintenance jobs while powered on. The first supported job action
  SHALL be `update-app`, which starts the existing local update service
  described by FR-035. Additional allowed actions MAY include `sync-progress`,
  `enable-message-sync`, `backup-data`, `write-status`, and `restart-app`;
  `enable-message-sync` SHALL only install the repository-owned message-sync
  user units, enable the fixed timer, set the local configuration flag through
  an atomic backed-up write, and start one sync. The worker SHALL reject any
  unknown action without running it. Jobs SHALL be durable while a station is
  offline, idempotent by AWS job id, and SHALL record a local status file with
  the latest job id, action, result, timestamps, and non-secret error summary.
  The remote worker SHALL never execute arbitrary shell text from AWS.
  `update-app` SHALL be marked successful only after the local update report
  has a successful/current terminal state and its ending commit matches the
  job's optional expected commit. Missing, blocked, failed, or rolled-back
  reports SHALL fail the AWS job with a non-secret reason. A read-only
  `diagnose-update` action MAY collect branch, commit, tracked-change paths,
  free disk space, and app/browser service state without modifying the
  checkout.
- **FR-038** *(V1)* The 7-inch touch UI SHALL provide an adult System page
  reachable without a keyboard. It SHALL show Wi-Fi/network status useful for
  troubleshooting, and SHALL provide admin-PIN-gated actions to restart Wi-Fi
  and exit the kiosk browser to the Raspberry Pi desktop. It SHALL also show
  whether an on-screen keyboard tool is installed and provide an admin-PIN-gated
  action to open it. When the local update service is installed, it SHALL
  provide an admin-PIN-gated action to start the station update wrapper. When
  the local student-attempt sync service is installed, it SHALL provide an
  admin-PIN-gated action to request a progress sync. It SHALL also show the
  current app version/branch, update timer/result, latest student sync status,
  and latest local backup age/name. A manual Sync Now request SHALL return a
  visible completed/skipped/finished outcome when the local service returns.
  These controls SHALL be
  available locally on the touchscreen even if internet access is down, though
  updating and syncing may require internet access. Touch admin PIN
  entry SHALL be possible without a physical keyboard and SHALL NOT trigger the
  speaker, LED, Morse playback, or keyer feedback. A local maintenance helper
  SHALL allow an adult to set or reset the station admin PIN without
  hand-editing JSON, creating a backup before changing the station config. The
  student-facing touch menu SHALL also provide a non-PIN shutdown flow with a
  confirmation screen and a clear instruction to wait until the display goes
  dark before using the station power switch.

## Rhythm analysis *(V2 — added retroactively; shipped in legacy `674fdd8`)*

- **FR-036** Every keyed attempt (practice, word, bonus) SHALL store a rhythm
  summary derived from its timing events: dot/dash counts and averages, gap
  averages by type (symbol/letter/word), dot and dash consistency scores,
  dash-to-dot and letter-gap ratios with 0–100 ratio scores, an overall
  rhythm score (mean of available sub-scores), and one primary feedback
  sentence. Timing events per attempt SHALL be capped at 240.
- **FR-037** An admin rhythm view SHALL show, per student: rhythm-scored
  attempt counts by source, recent averages of the FR-036 metrics, a trend
  delta comparing early vs. recent windows (≥ 4 scored attempts required;
  labels: "Improving +N" at ≥ +5, "Watch trend −N" at ≤ −5, else "Steady",
  "Need more data" below threshold), and the most recent attempts. This view
  SHALL be admin-PIN-protected. *(Delta: legacy `/admin/rhythm` is
  unauthenticated.)*

## Family Morse messages *(V2)*

- **FR-039** Messaging SHALL unlock for a non-guest student when Words
  practice is unlocked. A message SHALL contain only uppercase A-Z letters
  and single spaces, use at most 3 words and 20 letters, and use only letters
  that have graduated into the active sets of both sender and receiver.
- **FR-040** The sender SHALL choose a receiver from a preconfigured family
  directory. Messages SHALL be addressed to a stable `student_uuid`, with the
  current `student_id` retained as a compatible storage alias, not to one
  station, so the receiver may open the same inbox from any approved family
  station where that student is rostered.

- **FR-041** The 800x480 composer SHALL work without a keyboard. It SHALL
  support (a) touch word tiles filtered to the allowable letters and (b)
  physical-key entry that captures and decodes one complete word from the
  student's available message vocabulary before adding it to the draft. The
  message vocabulary MAY include useful single-letter words such as `I` as
  soon as both operators know the required letter, without adding that item to
  scored Words practice or changing Words completion totals. The
  sender SHALL be able to open a scrollable touch Word Bank that lists all
  available shared words grouped by unlock set and choose a word from that
  list. The Word Bank SHALL also be reachable from Words practice as `Words I
  Know` and SHALL mark each word as new, tried, or done based on Words-practice
  attempts. Word boundaries SHALL be inserted automatically. It SHALL provide
  touch controls to retry the currently keyed word without changing the draft,
  undo the last completed word, and clear the complete message as distinct
  actions. Letter-at-a-time construction SHALL NOT be the primary
  message-keying flow.
- **FR-042** A draft SHALL render as ordered letter tiles showing the plain
  letter with its Morse code directly underneath and SHALL also render ordered
  word tiles for draft-level editing. Selecting a word SHALL let the sender
  replace it from the Word Bank, remove it, or move it left/right without
  erasing the rest of the draft. Selecting a letter MAY remain available for
  fine correction. The sender SHALL be able to play the complete draft through
  the speaker and LED before sending.
- **FR-043** Sending SHALL require a separate review screen that shows the
  receiver, complete text, letter-by-letter Morse, and a Play action. Review
  SHALL lead to a supported `Key It` stage before the receiver-named Send
  action becomes available. The sender SHALL attempt every word at least once
  as a complete keyed word. Correct letters within an unsuccessful attempt
  SHALL remain visibly credited; a successful word SHALL advance automatically.
  After the first attempt the sender MAY reveal the target Morse, and after
  three unsuccessful attempts the sender MAY mark that word practiced with
  help and continue. Retry, hint, accuracy, elapsed-time, and timing-event data
  SHALL be recorded without changing the reviewed text. Keying state SHALL
  survive refreshes and SHALL reset whenever the draft text changes. The send
  endpoint SHALL reject a draft that has not completed this stage. The message
  SHALL remain editable until an explicit receiver-named Send action; a sent
  message is immutable.
- **FR-044** The receiver inbox SHALL show sender, received time, and state
  without revealing unopened message text. Opening a message SHALL first show
  blank letter slots grouped into words and provide whole-message playback
  through the speaker and LED.
- **FR-045** Guided decoding SHALL advance one letter at a time. It SHALL offer
  four large touch choices drawn from the receiver's active letters and these
  progressive aids: replay letter, replay word, slower speaker/LED playback,
  show Morse, then reveal letter. Every playback SHALL synchronize speaker and
  LED per FR-010. Correct choices fill their slot; the full word remains hidden
  until its letters are completed or revealed.
- **FR-046** Completing a message SHALL preserve the decoded text, celebrate
  once, and offer Play Again. A later version MAY add a Key It Back activity.
  Message work SHALL count toward effort time and message badges but SHALL NOT
  change core letter mastery until student testing supports a later spec change.
- **FR-047** Each message SHALL have durable states for `queued`, `available`,
  `opened`, and `decoded`. State transitions SHALL be idempotent and SHALL sync
  across approved stations so a message decoded at Pappy's station does not
  remain falsely unread at the receiver's home station.
- **FR-048** The canonical message content SHALL be normalized plain text;
  Morse SHALL be recomputed with FR-001 rather than trusted from a client or
  cloud payload. Duplicate delivery of the same message ID SHALL create no
  duplicate inbox item, celebration, or effort credit.
- **FR-049** Local messaging SHALL function without AWS for UI and learning
  tests. When family delivery is enabled, S3 SHALL hold the durable outbox,
  inbox, and receipts so stations may remain powered off for days; AWS IoT MAY
  provide arrival notifications but SHALL NOT be the only message copy.
- **FR-050** A failed or unavailable internet connection SHALL leave the sent
  message visibly queued on the sender station and retry later without child
  intervention. A child-friendly status SHALL distinguish Queued from Sent;
  technical failure details belong only in logs/admin status.
- **FR-052** A station sync worker SHALL publish local learning snapshots and
  immutable outbox records, download only inbox/status records addressed to
  locally rostered students or the local station, and upload opened/decoded
  receipts. It SHALL run safely after boot, on a ten-minute timer, and on
  adult demand; repeated runs SHALL be idempotent.
- **FR-053** A cloud router SHALL independently validate outbox and receipt
  records against the family directory and current minimal learning summaries
  before writing inbox or status copies to approved station prefixes.
- **FR-054** Cross-station student progress sync SHALL preserve practice from
  every approved station by uploading and merging immutable attempt records.
  It SHALL not use newest-snapshot-wins for writes, SHALL not overwrite a
  student's derived progress file from another station, and SHALL quarantine
  conflicting duplicate attempt IDs for adult review. Its single-run lock
  SHALL recover automatically after power loss when the recorded owner process
  no longer exists or the lock is older than two hours, while still rejecting
  a concurrent sync whose owner is active.
- **FR-055** The 800x480 touch practice screens SHALL show a prominent,
  text-based result in the existing title bar after each checked answer.
  Correct answers SHALL show `Correct!` in a bold success state; incorrect
  answers SHALL show `Try Again` in a distinct needs-work state. The detailed
  feedback message SHALL remain available in the practice content, and the
  title-bar result SHALL not change scoring, playback, LED behavior, automatic
  advancement, or consume additional screen height.
- **FR-056** Once Words is unlocked, a new Words visit SHALL begin with an
  unfinished available word instead of always restarting at the first catalog
  word. Advancement SHALL use a repeating five-word learning cadence of three
  unfinished words followed by two completed review words. Missed words SHALL
  remain unfinished and return in later cycles; completed review words SHALL
  prioritize lower accuracy and fewer prior attempts. After every available
  word has been completed, all Words slots SHALL remain available for review.
  Student-facing Words percentage SHALL be distinct completed words divided by
  currently available words, making every available set capable of reaching
  100%. Progress wording SHALL identify the numerator as distinct words
  completed. Lifetime correct/attempt accuracy SHALL remain recorded and
  available to adult analysis but SHALL not be the primary student score. When
  a newly active letter group expands the available Words catalog, the newly
  available words SHALL start incomplete; for example, adding D and U after the
  prior 42-word set is complete SHALL show 42/56 words complete, not 100%, and
  adding C, W, H, and L after the prior 56-word set is complete SHALL show
  56/80 words complete, not 100%.
- **FR-059** Warm-Up Review SHALL be offered from Daily when a student has
  non-warm-up practice history but has been away from normal practice for at
  least 3 calendar days and has not already completed today's warm-up. The
  Practice menu SHALL also provide a manual Warm-Up entry point so a student or
  adult can start review on demand. The warm-up SHALL review only currently
  active letters, require 10 review signals, log attempts with mode `warmup` and
  `review_only=true`, count toward effort and rhythm history, and SHALL NOT
  change Send/Read/Listen/Echo/Learn mastery, unlock gates, or the 20-signal
  Daily Mission count. Correct Warm-Up keying SHALL rotate to another learned
  letter after a short readable pause, but completing the 10-signal goal SHALL
  NOT force the student out of Warm-Up; the student SHALL decide when to keep
  reviewing or return to the normal Daily next-step flow.
- **FR-060** *(Future)* `Words I Know` SHOULD include eligible student/operator
  display names once the viewing student has learned every letter required for
  that name. Name words SHOULD follow the same active-letter filtering as the
  normal Words catalog while keeping a distinct source label so adults can
  decide whether name practice counts toward Words completion, messaging, or
  both.
- **FR-061** *(V1)* The touch application SHALL show a full-screen idle
  screensaver after 3 minutes without touch, keyboard-test, or physical-keyer
  activity. Each recall cycle SHALL show one random A-Z or 0-9 Morse pattern
  alone on a black background for 5 seconds, then reveal its matching
  character for 3 seconds while keeping the Morse visible. The character
  element SHALL remain empty as well as visually hidden during recall so the
  prior or next answer cannot flash during a cycle transition. The next cycle SHALL
  choose a different character and safe screen position. The screensaver SHALL
  produce no automatic sound or LED activity. The first touch or keyer press
  SHALL dismiss the screensaver and be consumed as wake-only input.
  Physical-keyer wake input SHALL be cleared and SHALL NOT count as a practice
  or Words attempt. The existing 10-minute idle return to `/touch` SHALL remain
  in effect. Shutdown-in-progress screens SHALL not start the screensaver.
  The mouse cursor SHALL remain hidden throughout the touch application,
  including over interactive controls and while the screensaver is visible;
  this SHALL NOT hide the cursor on the Raspberry Pi desktop after kiosk exit.
- **FR-062** *(V1)* Deployed Pi stations SHALL run the Chromium kiosk as a
  supervised user service rather than a one-shot desktop autostart process.
  The service SHALL wait for the graphical Wayland socket and Morse web app,
  run Chromium as its tracked main process, and restart it automatically after
  an unexpected exit. Installation SHALL be idempotent, remove legacy Labwc
  and XDG browser autostart entries only after the supervised service starts,
  and be applied by the normal station update path. The adult `Exit Kiosk`
  action SHALL stop supervision before closing Chromium so the recovery
  desktop remains available until an adult restarts the service or station.
  A successful software update SHALL restart an active supervised browser so
  new frontend assets load immediately. Uploaded station status SHALL include
  the browser service name and active state. The update path SHALL rerun the
  idempotent installer before an already-current exit so a station whose first
  self-update could not execute newly fetched installer logic heals on the
  next update check. An intentionally stopped, already-installed browser SHALL
  remain stopped during that preflight.
  *(Delta: 2026-11-30)* Three unexpected crashes within five minutes MAY
  trigger one automatic Chromium profile replacement. The original profile
  SHALL be preserved, student files SHALL remain untouched, and further
  failures SHALL require owner review. Normal stops and launcher prerequisite
  failures SHALL NOT reset profiles. Admin sessions and the fixed IoT
  `repair-browser` action MAY explicitly request another preserved-profile
  repair. Repair and update browser checks SHALL require ten seconds of stable
  Chromium process identity. Status uploads SHALL include restart count,
  recovery state, free disk space and maintenance timer scheduling fields,
  without browser contents or private profile paths.
- **FR-063** *(V1)* Signal Drop SHALL provide kid-facing Send and Read games
  using only the current student's active letters. Send SHALL show falling
  letters and accept physical-keyer or spacebar Morse; Read SHALL show falling
  Morse and accept large touch letter choices. A correct answer SHALL clear
  every visible copy of that target. A missed or incorrect signal SHALL give
  immediate corrective feedback, return that letter to the review mix, and
  SHALL NOT remove mastery or end the game. In Send, an incorrectly keyed
  answer SHALL mark the lowest target red, show a text `MISS` result with the
  target's Morse pattern, and leave that target falling; only a correct answer
  or reaching the bottom removes it. Prompt selection SHOULD target
  approximately 60% established letters, 25% recently activated letters, and
  15% weak or overdue letters, with safe fallback when a pool is empty. Fall
  speed MAY increase after sustained correct play and SHALL slow after misses.
  Signal Drop attempts SHALL count as effort/rhythm history but SHALL NOT
  change normal practice mastery, Daily Mission counts, or letter-unlock gates.
- **FR-064** *(V2)* Each station SHALL publish durable, duplicate-safe family
  activity events after confirmed software-update, progress-upload,
  message-upload, message-download, message-open, and message-decode outcomes.
  A Pappy station configured as the family activity reader SHALL refresh and
  cache events and latest station status from every approved station. Its
  PIN-gated, touch-friendly Family Activity page SHALL show last contact,
  installed commit, last confirmed update, last progress upload, message
  activity, failures, and a chronological history filterable by Updates,
  Progress, Messages, and Problems. A cloud refresh failure SHALL retain and
  display the latest valid local cache rather than replacing it with an empty
  view. Opening Activity SHALL render that cache without waiting for AWS; a
  requested cloud refresh SHALL run in the background with visible status and
  SHALL NOT block the app or start a duplicate refresh. Events SHALL
  distinguish an operation queued or uploaded to AWS from an operation
  confirmed by the remote device.
- **FR-065** *(V1)* A valid adult PIN entered from the touch interface SHALL
  start one bounded admin session that authorizes Admin System, Family
  Activity, operator management, timing, volume, and Admin System actions
  without asking for the PIN again. The session SHALL use a sliding 10-minute
  idle timeout, provide a persistent `Exit Admin` control on admin pages, and
  end on explicit exit, app restart, timeout, or navigation into a student
  practice flow. Ending a session SHALL leave student progress unchanged.

## Student identity

- **FR-057** Each named family student SHALL have one immutable RFC 4122 UUID
  shared by every approved station. Display names MAY change and legacy
  `student_id` slugs SHALL remain compatible storage/routing aliases. Guest is
  disposable and station-local and SHALL NOT receive a family UUID. Existing
  records without a UUID SHALL be mapped through the canonical family registry;
  records whose supplied UUID conflicts with their legacy ID SHALL be rejected.
  Canonical family legacy IDs SHALL be reserved: generic profile creation using
  the same display name SHALL receive a distinct suffixed ID and new UUID rather
  than assuming the existing family identity.
## Admin PIN touch targets (2026-09-08)

The main admin unlock keypad uses buttons at least 52px high with 24px digits
and a 330px panel in the 800x480 touch layout. Clear, Back, the masked PIN,
error feedback, and Enter Admin must remain visible without scrolling. This
does not alter PIN validation or enlarge the legacy add-student form keypad.
## Activity recovery evidence (2026-09-12)

Retain historical update failures, but show them as recovered with neutral styling
in Updates rather than Problems when a strictly later successful/current update
result exists for the same station and no newer failure supersedes it. Generic
check-ins, equal timestamps, invalid dates, and other stations are not recovery
evidence. Station summaries use the latest dated update outcome and say "Last
update check OK", not a claim of current online status. Original events are unchanged.
## Station artwork (2026-11-28)

Use four-operator artwork version 1 for boot and version 2 for desktop wallpaper.
Install a dedicated `morsepi` Plymouth theme rather than replacing OS-owned pix
assets. Preserve previous theme configuration and custom image on installation.
Scale the entire splash proportionally on black; do not crop faces or hardware.
Rebuild initramfs with failures reported. Installation requires administrator
access; app updates alone do not imply successful boot-theme installation.

## Message corruption isolation (2026-11-28)

Individual unreadable inbox/outbox JSON files must not block student selection,
Daily, or listing healthy messages. Preserve originals plus deduplicated forensic
copies and a diagnostic with discovery timestamp, operation, and filename (no
message text). Admin System must indicate preserved message evidence requiring
owner review, including after manual isolation. Direct access and sync updates
to damaged records remain fail-closed; do not interpret corruption as missing
data or automatically replace it from the cloud. Practice storage remains strict.
Message writes use same-directory temporary files, file fsync, atomic replace,
and directory fsync; callers serialize read/modify/write transactions.

## Read and Listen choice challenge (2026-09-17)

Read and Listen use up to six distinct choices, including the correct active letter, with
no typed input/Answer button in either layout. Never include locked or Learn-only
letters to fill the count. Prefer three closest Morse patterns by symbol edit
distance (ties favor lower strength in the current mode), then sample two remaining letters
without replacement, weighted by that mode's weakness (weight 1 + 2 * (1 - strength)).
Weaker letters are more likely, not guaranteed; strong letters remain eligible.
Shuffle ties and final positions. Missing mode-specific
history counts as zero strength. Listen autoplay and replay remain unchanged;
no visual code hint is added. Target selection and scoring are unchanged; distractors alone do not
count as practice of those letters.
