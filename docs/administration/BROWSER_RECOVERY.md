# Browser Recovery

The kiosk service records unexpected failures. Three failures within five
minutes permit one automatic recovery: the Chromium profile is renamed to a
timestamped `~/.config/chromium-recovery-*` directory. It is not deleted.
Practice data is outside this directory and is never reset by this process.
Chromium's sandbox remains enabled.

The one-shot guard is saved before renaming, including when a rename fails.
Repeated failures after this attempt require owner review. An intentional
kiosk exit, normal service stop, or prerequisite timeout does not reset it.

## Adult Repair

Enter Admin, then select **Repair Screen**. This stops the kiosk, preserves its
profile, and starts a fresh one. Browser preferences and login cookies reset;
student progress does not. Another Chromium process prevents the rename.
The repair service fails if Chromium does not remain stable for ten seconds.
The UI reports that repair started, not that it succeeded.

AWS IoT supports the fixed `repair-browser` action after this release has been
installed. It cannot repair a station that is offline or whose job agent cannot
run. It runs as the station user, without sudo or arbitrary shell commands.

## Diagnostics

Uploaded station status includes `health.browser_restarts`,
`health.browser_recovery`, `health.disk_free_mb`, and `health.timers`.
Always interpret these with `checked_at`; an old report is not live health.
No profile contents or backup path is uploaded. Local recovery state is at
`~/.local/state/morsepi-browser/recovery.json`.

Still pending: dedicated touch health-detail view, remote fault rehearsal,
and a separately reviewed privileged artwork installer. App recovery cannot
repair failed storage, lost Wi-Fi credentials, or loss of power.
