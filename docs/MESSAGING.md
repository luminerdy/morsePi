# Family Morse Messaging

## Holiday typing and keying

The new composer is enabled by the station-local
`holiday_messaging_enabled: true` setting. After installing compatible software,
run `python3 scripts/enable_holiday_messaging.py`, or issue the fixed IoT action
`enable-holiday-messaging`. Activation backs up the configuration. Deploy the
updated cloud router before enabling stations. Leave the setting absent/false
to retain the existing composer and curriculum access gate.

Enabled named operators can open Messages immediately. The in-app keyboard
offers letters and a 123/ABC switch. Known uses signals active for both operators;
All permits A-Z and 0-9. The choice is remembered per student. Messages allow
five words and 40 letters/digits total, excluding spaces. Drafts save during
typing; stale browser edits are rejected instead of overwriting newer text.

Choose Key Each Word, key a complete correct word, then advance. Show Code and
Play Word provide help immediately. The server requires every word correct
before sending; continuing after three misses is no longer supported, including
for existing assisted drafts. Editing a word invalidates its completion;
structural changes reset all words. Unchanged words at the same positions retain
their work. Received messages use playback, signal choices, and hints; unfamiliar
signals offer Show Me. Messaging still does not grant curriculum mastery.

All messages carry `mode: all`. Known uses the legacy wire representation with
no mode field, interpreted as Known. All, messages containing digits, and messages exceeding the legacy three-word /
20-character limit require fresh capability evidence from every approved receiver station, since cloud
delivery copies an inbox to all of those stations. This can leave a recipient
waiting until an additional approved station is updated and active. Missing
evidence keeps new message types and longer Known messages unavailable; it does not discard existing mail.

Station capability is taken from its newest valid approved operator snapshot.
A child does not need a local sign-in profile on every approved receiving station.
Learning letters still come exclusively from that child's own snapshots.

The sections below describe the legacy composer when holiday typing is disabled.

## Student identity

Messages retain the legacy sender and recipient IDs used in existing paths,
and new messages also carry canonical UUIDs from
`config/family_registry.json`. Existing UUID-less messages remain readable and
are enriched when newly uploaded. Any supplied ID/UUID mismatch is rejected
before routing or delivery. A UUID identifies a student but does not authorize
access; station rosters and IAM policy still control delivery.

## Current Scope

Phase 7A provides kid-friendly Morse messages between students whose progress
is available on the same station. Phase 7B adds an offline-friendly S3 worker
and independently validated cloud router while preserving the same child flow.
The S3/Lambda transport passed its three-station rehearsal. Ten-minute polling is enabled for Pappy, Astrid/Liara, and Campbell/Olivea.
The holiday composer is enabled on Pappy and Campbell/Olivea; Astrid/Liara
still needs the matching software update and activation.

Messaging unlocks after a student has unlocked Words practice (`S` and `O`).
Guest Operator cannot send or receive messages.

## Student Flow

### Compose and Send

1. Open Messages from Daily or the touch menu.
2. Choose an eligible recipient.
3. Add short known words with touch tiles, or key one complete available word
   and tap Add Word.
4. Tap a letter tile to replace or remove it; Undo and Clear are also available.
5. Review the letters and Morse code, then use Play to hear the message and see
   it on the station LED.
6. Tap Send.

Keyed words must already be available in Words practice, and the composer adds
the space between completed words automatically. Undo removes the most recently
added word. Try Word Again clears only the word currently being keyed and keeps
the completed message safe. Clear Message removes the entire draft. The message
is limited to three words and 20 letters. Every letter must be
active for both the sender and receiver. The server repeats all validation at
send time so a changed or tampered draft cannot bypass these rules.

### Receive and Decode

1. Open Messages and choose an unread inbox item.
2. Tap Play Again to hear the message and watch the LED.
3. Decode one signal at a time using four large letter choices.
4. Use Hint when needed. Hints progress from slower playback, to showing the
   Morse pattern, to revealing the letter.
5. Continue until the complete message is visible.

Plaintext is hidden until each position is solved or revealed. Decoding effort,
elapsed time, attempts, and hint use are logged. Message work counts as effort
and can earn `First Message Sent` and `Secret Message Decoded` badges, but it
does not change letter mastery.

## Station Configuration

`data/station_config.json` has two separate student lists:

- `students`: operators allowed to sign in on this station.
- `family_students`: approved message recipients across the family.

In Phase 7A, a family member is eligible only when their local progress is
available and both students have unlocked messaging. A missing or stale remote
learning summary will become a friendly Try Later state in Phase 7B.

## Local Data

Messaging uses `morsepi-message-v1` records and stores data under each student:

```text
data/students/<student-id>/message_draft.json
data/students/<student-id>/message_events.jsonl
data/students/<student-id>/message_inbox/<message-id>.json
data/students/<student-id>/message_outbox/<message-id>.json
```

Writes use a temporary file and atomic replacement. Delivery is duplicate-safe
by message ID. Student reset backs up and removes this data, and normal station
backups include it because the whole `data/` tree is archived.

## Phase 7B Transport

The Phase 7B implementation adds:

- minimal student learning summaries for eligibility checks;
- durable S3 outbox, validated inbox, and receipt objects;
- retry-safe upload and download while stations are intermittently powered;
- optional AWS IoT notifications that prompt a station to check S3;
- kid-friendly queued, available, opened, and decoded states across homes.

Each Pi writes only under its existing station-owned S3 prefix and reads the
sanitized family summary. The Lambda router validates outbox objects and writes
inbox copies only to stations approved for the receiver. Opened and decoded
receipts synchronize forward across the sender and all receiver stations.

The worker is off unless `message_sync_enabled` is true. See
[CLOUD_MESSAGING_DESIGN.md](CLOUD_MESSAGING_DESIGN.md) for paths, trust
boundaries, duplicate handling, and the deployment rehearsal.

S3 remains the durable source of truth. IoT notifications are an optimization,
not the only delivery path.
