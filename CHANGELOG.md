# Changelog

User-facing changes from the product-documentation transition onward.
Earlier development history is in the [project log](docs/PROJECT_PLAN.md).
These dated entries are not numbered release tags.

## 2026-12-27

- Family Progress shows each child's island activities, first daily recall
  by letter, and accuracy including retries. Island play stays separate from
  lesson scores.

- Island signals now require the telegraph key. Prompts use known letters
  without showing or playing the answer.
- Space out nature discoveries, deliver practice credit in smaller parcels
  and unwrap one surprise a day. Existing pages and gifts are preserved.

- Discover eight real plants and animals on Morse trips. Open the Nature
  journal in the Field book for illustrated questions and offline clues.

- Unwrap gifts from island friends after practice mail and Daily supply drops.
  Golden seeds, star bait and treasure maps give bonuses during play.

- Pip’s mailbox rewards saved and new Morse practice. Collect letter stamps,
  day rewards and a welcome-back bonus after time away.

- Follow The Lost Lantern from Pip’s first rescue to a final Morse message.
  Tap the lighthouse on the map for your next step.

- Watch sprouts flower, water them again and return for ripe berries.
  The map and pier show garden reminders. Share a berry at the cabin to
  earn a friendship heart and five coins.

- Drag tools across three garden beds and cast from the fishing pier. Wait for
  a long tug to land a silverfin. The market now sells berry seeds and bait.

- Added Telegraph Adventures with saved islands, Morse rescues and treasure
  locks, gardening, fishing, a bakery, cabin colors and Daily supply drops.
- Removed Signal Maze and its five-minute play allowance.

## 2026-12-26

- Touchscreen arrows now move the rover one square per tap and stop, making
  maze navigation easier. Controller and keyboard movement remains continuous.
- Fixed the 8BitDo Micro D-mode D-pad and Start mapping using the physical
  controller's Linux input layout. Standard-mapped controllers remain supported.

## 2026-12-25

- Added Signal Maze to the Reward Arcade: finishing a Daily Mission earns five
  minutes of station-local playtime per student, with touch, keyboard, and
  standard gamepad controls. Saved allowances survive refreshes and restarts;
  pause/disconnect handling and automatic return keep practice easy to resume.
- Pi display and physical USB/Bluetooth controller checks remain pending.

## 2026-12-20

- Optional holiday messaging adds a touchscreen keyboard, Known/All signals,
  and letters/numbers within five words and 40 characters. Each word must be
  keyed correctly before sending; immediate hints and playback provide help.
- Receiver compatibility checks and a backup-first activation action support
  staged station updates. Custom-host rollouts now target only specified hosts.

## 2026-11-28

- A damaged message no longer blocks student selection, Daily, or healthy
  message listings. Admin System flags preserved messages for owner review.
  Corrupt message copies cannot be silently overwritten by retries or sync.

## 2026-09-17

- Listen now offers six letter choices with similar patterns and varied
  alternatives weighted by Listen progress. Removed typed-answer controls;
  autoplay and Play Again are unchanged.

## 2026-09-15

- Read practice now offers six letters instead of four and a typed answer.
  Alternatives favor similar Morse patterns and vary with Read weaknesses.

## 2026-09-08

### Improved

- Larger admin PIN buttons and digits, with the complete error-state form still
  visible on the 7-inch screen.

- Application organized into a domain-based `morsepi/` package; station launch
  commands and data locations remain compatible. Browser asset URLs are unchanged.

- More reliable progress, settings, and message saving, with coordination
  between practice and synchronization to preserve new attempts.
- Damaged JSON is preserved for recovery instead of silently becoming empty
  progress; incomplete attempt records stop further appends.
- Browser request protection and restart-persistent admin PIN lockout.
- Product-oriented README, audience documentation guides, roadmap, contribution
  guidance, and a policy for future numbered pilot releases.

### Verification and Limits

- Security/storage code passed 317 automated tests and GitHub CI; Pappy
  installed release revision `6e64aed`. Remote installations are pending receipts.
- Individual-file durability is improved; full multi-file recovery and remaining
  maintenance scripts still require hardening. See [spec status](specs/STATUS.md).
- Documentation-only changes do not require restarting stations.
