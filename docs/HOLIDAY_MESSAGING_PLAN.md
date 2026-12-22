# Holiday messaging implementation and rollout plan

Status: finalized and merged. Pappy, Campbell/Olivea, and Astrid/Liara have
the permanent station update and enabled cloud messaging.

## Goal and agreed experience

Let children send meaningful family messages before they have learned the whole
alphabet: choose a recipient, type a short message, key each word correctly,
then send it for the recipient to decode.

- Add an in-app touchscreen keyboard: A-Z, a 0-9 page, Space, Backspace, Clear.
  It must work offline without installing an operating-system keyboard.
- Keep limits of five words and 40 letters/digits, excluding spaces. Display
  both counters. Validate on the server as well as in the browser. Reject
  punctuation and unsupported characters; normalize case and whitespace.
- Known permits only the sender/recipient intersection of active curriculum
  characters. All permits ASCII A-Z and 0-9. Explain Known as "Signals you both
  know"; active curriculum characters are the existing eligibility measure,
  not a new claim of mastery.
- Remember the mode per student; proposed holiday default is All. Store the
  selected mode in the draft and sent message. Missing mode means legacy Known;
  reject unrecognized modes.
- Named family operators can access Messages before Words practice unlocks.
  Guest restrictions and configured family membership remain enforced.
- Key one word at a time. Playback and visible Morse provide help, including
  immediately for unfamiliar signals. A word advances only after one complete
  correct attempt. Do not combine partial successes across failed attempts.
- Preserve completed words during retries and restarts. Show "Word 2 of 3" and
  completed check marks. Save the typed draft without requiring a typing pause
  to become a send action.
- Remove the current three-attempt assisted bypass. Existing assisted draft
  words must be keyed correctly under the new rule before sending.
- Keep received plaintext hidden while decoding, with replay, slower playback,
  pattern help, and reveal. Ensure digit answers and unfamiliar targets appear
  in the choices. Current composer mode never blocks opening an existing inbox.
- Continue recording effort, hint use, and message badges; do not grant lesson
  mastery from message assistance.

## Implementation sequence

1. **Define shared message rules and compatibility.** Add a single explicit
   A-Z/0-9 supported character set, mode validation, limits, and mode-dependent
   eligibility. Extend message/draft/cloud serializers so mode survives every
   hop, backup, retry, and receipt update. Preserve old letters-only messages.
   Advertise receiver support for the new message rules separately from learning
   progress; an old receiver must not receive an unsupported All/digit message.
2. **Build the touch composer.** Update `touch_message_compose.html`, touch CSS,
   and `static/app.js` with the keyboard, counters, mode switch, and draft saving.
   Keep word-bank suggestions as optional shortcuts. Typed words need not belong
   to the practice word bank. Disable unavailable Known keys. Switching modes
   preserves text and identifies characters that need editing. Handle saves in
   order so rapid taps or navigation cannot restore stale draft text.
3. **Integrate word keying.** Reuse the existing `/touch/messages/key` flow in
   `morsepi/app.py`. Bind completion to the saved draft revision and words; text
   edits invalidate affected completion, and server submission rejects stale
   attempts. Retain unchanged completed words where their identity is unambiguous;
   resetting completion after structural edits is acceptable for the first
   release. Recheck mode and recipient eligibility after changes. Enforce all
   words correct at the send endpoint, not just through a disabled button.
4. **Update access and decoding.** Remove curriculum gates from message access
   and All recipient selection, while keeping student/family authorization.
   Known with no usable shared characters offers a friendly switch to All.
   Update decode choices, display labels, and help for digits and unfamiliar
   signals. Preserve opened/decoded receipts and existing inbox state.
5. **Update cloud transport.** Change `morsepi/messaging/message_store.py`,
   `message_cloud.py`, sync conversions, and the Lambda router package together.
   Known keeps shared-progress validation; All skips only that curriculum check.
   Keep identity, routing, character, length, timestamp, and payload validation.
   Use a rollout setting that leaves the new sending experience disabled until
   compatible receivers and cloud validation are verified. Capability must be
   explicit; absent capability means legacy receiver.
6. **Verify and document.** Add focused store, route, cloud, and sync tests:
   numbers, limits, unsupported input, unauthorized recipients, Known/All,
   missing/invalid modes, stale saves, edits after keying, reload/resume, strict
   word completion, legacy assisted drafts, and mixed-version delivery. Run the
   repository regression suite and CI. Update messaging docs and the kid guide.

## Pappy first-device check

Read-only SSH check during planning found:

- Address: `10.10.10.144`; SSH user: `morse`; hostname: `PiMorse`.
- Checkout: `/home/morse/morse-station`, branch `release/pi`.
- Installed commit: `444d011728ccfb6d515bda02b4e4e4b19af9e6b9`.
- No tracked changes reported; `data/` appeared as untracked station data.
- App, message-sync timer, and remote-update timer were active.
- Local `/touch` returned HTTP 302; check the redirect destination and usable
  screen during acceptance, since this response alone is not a full health test.

Recheck these facts immediately before rollout. Do not replace station data or
configuration with example files.

## Deployment sequence

1. Develop on a `codex/` feature branch. Build a concrete tested candidate and
   record its exact commit and compatibility notes. Keep public docs free of
   student data and secrets.
2. Back up Pappy's current data and record the installed revision. Test the
   candidate on Pappy in isolation before promotion to `release/pi`, using a
   separate checkout/test data and stopping conflicting app/GPIO users. Restore
   the normal service afterward. This avoids exposing a candidate to other
   devices that already follow the release branch.
3. On Pappy's actual display/key, test type, edit, backspace, limit handling,
   letters/numbers, failed-word retry, help, restart/resume, strict Send gating,
   and decoding with two test operators. Verify speaker and LED playback.
4. Promote the tested changes to `release/pi`; wait for CI on the exact promoted
   commit, which may differ from the development commit. Record that release
   hash and keep the branch stable while jobs expect it.
5. Deploy backward-compatible cloud router support before enabling new sending.
   Retain the previous Lambda artifact/version for rollback. Verify old Known
   delivery still works. Keep All/digit delivery disabled for legacy receivers.
6. Update Pappy through its existing installed updater, then repeat the physical
   acceptance checks on the actual release commit. Direct single-device command:

   ```bash
   ssh morse@10.10.10.144 "cd /home/morse/morse-station && /home/morse/bin/update-morse-station.sh"
   ```

   Custom-host selection has been fixed and tested: `rollout_release.py --host
   pappy=10.10.10.144` now selects only Pappy. With no station or host options,
   the helper still selects both grandkid stations.
7. Query current remote station reports, message-sync enrollment, installed
   updater capabilities, and pending jobs. Issue one AWS IoT `update-app` job
   per station with the exact `expected_commit`. Devices pick up pending jobs
   when powered on and online. Use existing allow-listed actions; no new router
   port forwarding or arbitrary remote shell jobs are needed.
8. Update one grandkid household first. Require fresh successful update evidence,
   matching installed hash, healthy app/sync services, and advertised receiver
   capability. Enable the new sender experience for Pappy and that household;
   send and decode in both directions, including digits and a retry after an
   offline period. Then repeat for the other household.
9. Record each station as pending, verified, or blocked. A queued job or GitHub
   push does not establish installation. `Sync Now` moves data; it does not
   install this feature. Refresh the kiosk page after a successful app update
   so it loads the matching HTML/JavaScript assets.

## Recovery

Use the existing updater's backup, regression tests, health checks, and automatic
code rollback. If pilot acceptance fails, disable new sending and stop further
jobs. Preserve drafts, inbox/outbox, and evidence. Restore the previous router
artifact if needed, coordinating queued All messages so they are retained for
retry rather than rejected or silently lost. Prefer additive storage changes;
software rollback alone does not reverse data migrations. Rehearse rollback
with a saved All/digit message before family deployment.

## Candidate validation evidence

- Pappy's final isolated Linux checkout passed all 355 regression tests without skips.
- Browser at 800 x 480 verified keyboard fit, letter/digit entry, ordered draft
  saving, transition to Word 1 of 2, and immediate Morse hints.
- Final compatibility hardening and its capability-validation test are included
  in the successful 355-test run.
- The local Windows suite reaches a temporary-Git environment failure in update
  diagnostics; the complete Linux run is the release-relevant evidence.
- Activation is now a fixed IoT action, `enable-holiday-messaging`, with an
  idempotent helper that backs up and preserves station-specific configuration.
- Normal Pappy data and family cloud transport remain outside the isolated trial.

The physical trial uses `/home/morse/holiday-preview`, the real key/LED, and
separate `data-preview` records, with no cloud sending. It temporarily serves
port 5000, while the normal app is runtime-masked and its update/IoT timers are
paused. A 30-minute transient timer restores the normal app, timers, and browser.
Manual early restoration is `bash /home/morse/holiday-preview/restore-normal-station.sh`.
The normal pre-trial backup is
`data/backups/20261219-175921-pappy-test-station-holiday-canary.zip`.
Do not promote or deploy the router until the physical trial result is recorded.

## Nearby second station

Campbell/Olivea is currently reachable at `10.10.10.148` (hostname
`morse-campbell-olivea`, station ID `campbell-olivea-station`). Its normal checkout
is `release/pi` at `444d011728ccfb6d515bda02b4e4e4b19af9e6b9`, with no tracked
changes. App, message-sync timer, and remote-update timer are active. The
`message_sync_enabled` and `holiday_messaging_enabled` settings are absent;
cloud message transport therefore still needs explicit enrollment/activation.

The candidate is staged separately at `/home/morse/holiday-preview` for Linux
regression checks, leaving Campbell's live app and data unchanged. Use a custom
host target for this visit; do not assume the older `.157` LAN address. Pappy's
30-minute hardware trial has restored its normal service and timers. Obtain the
hands-on trial result before the paired messaging rollout.

Campbell's staged candidate passed all 355 tests without skips (32.641 seconds).
Its normal application remained active throughout the run.

## Feedback: a little more room

After the hands-on trial, the requested allowance is five words and 40 letters
or numbers, excluding spaces. Every word still needs a correct complete keying
attempt. The touch counters read limits supplied by the server. Known messages
to older receivers retain three words and 20 characters until those receivers
are updated; cloud validation enforces the same compatibility boundary.

## Permanent two-station rollout: 2026-12-20

- Final source merged through PR #1; main commit
  `8855d4df1a5fc34fa62a4b2d1f1b15badc925eab`.
- Both normal station checkouts installed release commit
  `c9eadbdd217f48ee05ff941510687e802a9e6747`, which passed release-branch CI.
  Pappy used its installed updater. Campbell used AWS IoT job
  `morsepi-holiday-campbell-20261220165000` with that exact expected commit;
  AWS reported SUCCEEDED before local SSH verification.
- Both app/browser services and message-sync timers are active; both fixed
  activation helpers preserve configuration backups. Existing operator data
  remains in the normal data directories. Pappy no longer uses the trial.
- Router version 3 includes the independent station/roster compatibility check
  from the merged source. Its CI passed, the 361-test Pi suite passed, and a
  real existing snapshot invocation verified live All-mode publication.
  Prior Lambda code was downloaded and hash-verified under local `dist/` for
  rollback. No family messages were generated by the deployment checks.
- A full human send/key/decode exchange between these two installed devices is
  the remaining acceptance exercise. Liara's station is not updated yet.

## Astrid/Liara recovery and activation: 2026-12-21

The station is now at `10.10.10.153`. Its public SSH host fingerprint matched
its previously trusted `.129` identity, so the recovery retained strict host
verification with that alias.

The checkout reported the current `c9eadbd` release, but 45 tracked files were
zero length, including the app and messaging modules. The updater had failed
browser supervision preflight; the app was restarting and the kiosk was disabled.
The available evidence did not establish why the files became empty.

Recovery paused the five background timers and data writers, preserved the
tracked diff and file metadata, verified all Git objects, and restored only the
confirmed empty files from HEAD. All 573 data files were archived and checked;
a checksum-verified independent copy is retained in local ignored `dist/`.
Student/configuration file hashes matched before holiday activation.

The restored release passed all 358 tests without skips. The normal updater now
reports `current`; app, kiosk, message sync, and remote-update services/timers
are healthy. The kiosk was re-enabled and observed with zero restarts. Holiday
messaging was activated with a configuration backup, and the live cloud summary
now advertises `all-v1`. Liara can select Campbell in the composer.

A full OS reboot was not performed: both sudo and the standard reboot action
required interactive authentication. Application/kiosk restart and live health
checks passed. Recovery evidence and the original data archive remain under
`/home/morse/recovery/liara-empty-files-20261221T234249Z/` on the station.

## APT index repair and OS upgrade: 2026-12-22 UTC

A subsequent OS update on `.153` failed while parsing the downloaded Debian
trixie armhf package index (`Problem parsing Provides` / `Problem with MergeList`).
The installed package database passed its audit. The specific malformed index,
APT binary caches, and original dpkg status were preserved under
`/home/morse/recovery/apt-index-20261222T031022Z/`, and the index was downloaded
again with normal repository verification. Package-list parsing then succeeded.

The requested regular upgrade installed 319 updates and 26 new dependencies,
with no removals; APT kept 21 packages back. Existing configuration files were
preserved. A current station backup was created before installation and copied
to local ignored `dist/`. The root upgrade service completed with exit status 0.

A clean authenticated reboot loaded `6.18.65+rpt-rpi-v8`. This completes the
previously outstanding full-reboot check. After reboot, `apt-get update`,
`apt-get check`, and `dpkg --audit` succeeded; all 358 Morse tests passed without
skips. The app, kiosk, message-sync timer, and remote-update timer are active;
the kiosk has zero restarts and the application checkout remains clean at
`c9eadbd`. Liara's message screen responds and Campbell remains selectable.
