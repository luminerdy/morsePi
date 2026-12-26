# Reward Arcade: Signal Maze

Open **Arcade** from the touch Menu or Daily Mission screen. Signal Maze is an
original maze-chase game: guide an orange rover through the corridors, collect
the cyan crystals, and avoid the diamond-shaped patrol drones. Three shields
protect the rover; collecting all crystals opens another sector. The game has
no external downloads, music, accounts, or internet requirement.

## Earning playtime

Completing the existing Daily Mission earns five minutes of playtime for that
student, once per station-local calendar day. The existing mission completion
rules apply, without an additional accuracy requirement. Visit Arcade after
practice to claim and use the reward. Unused time expires at the next local day;
the next mission earns a fresh five minutes. Playtime stays on this station,
separate from other students. It is not synchronized between family stations.

Pause, resume, or return to practice at any point. Refreshing, reopening the
page, losing the connection, or restarting the app does not restore spent time.
The station saves playtime in prepaid five-second blocks. Pausing or leaving
can use the remainder of the current block (at most five seconds). When the
allowance finishes, the game stops and returns to Daily Mission after four
seconds. Clearing a sector or restarting after losing shields uses the same
remaining allowance. Scores and the current board are not saved across reloads.

## Controls

- **Touchscreen:** each arrow tap moves exactly one square, then stops. A tap
  toward a wall does nothing and does not queue a later turn. Use Pause or
  Resume to stop or restart the game timer.
- **Keyboard:** arrows move; Enter or Space starts or pauses; Escape pauses.
- **Gamepad:** D-pad or left stick moves; Start or the primary action button
  starts or pauses. Press a button after connecting so Chromium can detect it.

The rover starts still. With keyboard or gamepad controls it keeps moving until
a wall; turns are buffered until the next opening. On-screen arrow taps switch
to one-square movement immediately, including after using the controller.
Hiding the page, losing focus, or disconnecting the controller pauses the game.

## USB and Bluetooth gamepads

Start with a USB gamepad such as an 8BitDo SN30 Pro connected using a data-capable
USB cable. The game uses the browser's standard gamepad mapping. For models
with multiple modes, use a mode that Chromium maps as a standard controller
(typically X-input; follow the manual for the exact model). Button labels can
differ by controller mode. Unsupported mappings can still use touchscreen input.

Bluetooth uses the same game controls after pairing the controller in Raspberry
Pi OS. Pair and trust it during adult setup, then check that it reconnects after
both the controller and station restart. There is no pairing screen in the
Morse app. Test the exact controller model and firmware on the station before
deploying it to children.

Use the station's local Chromium kiosk at `http://127.0.0.1:5000` or localhost.
The Gamepad API requires a secure browser context; accessing the station over
plain HTTP using its LAN IP may leave gamepad access unavailable. Touch controls
remain usable. No extra controller Python library or GPIO connection is needed.

The 8BitDo Micro should use its **D** switch position. Its **K** position sends
keyboard input. On Pappy's Pi, D-mode exposes the D-pad as raw axes 6/7; Signal
Maze handles that profile as well as Chromium's standard controller mapping.
Raw Micro Start uses button 11. Changing controller modes may require pairing
again because the modes advertise different Bluetooth identities.

## Implementation and verification

`morsepi/learning/arcade_rewards.py` manages a student-local
`arcade_rewards.json`, using the existing station transaction and atomic file
writer. The file participates in the normal student reset and backup flow.
The arcade route computes mission completion on the server, binds play requests
to the selected student, and uses the existing CSRF protection. The browser
stops game updates when its paid lease expires and waits for a successful
renewal. A failed request pauses play rather than extending the allowance.

Run the Python regression suite with `.venv/Scripts/python.exe scripts/run_tests.py`
(or the station's Python environment). Browser logic tests require Node only on
the development machine: `node --test tests/test_arcade_game.cjs`. Node is not
required to run the station.

Before release, check on an actual 800 × 480 Pi kiosk: USB D-pad and primary
button mapping, Bluetooth pairing/reconnect, controller disconnect pause,
touchscreen controls, smoothness, midnight expiry, and the end-of-time return.

This is an original game, not the Pac-Man program or its artwork, levels, or
soundtrack. No ROMs or emulator are included.
