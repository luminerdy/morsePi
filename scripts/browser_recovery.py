"""One automatic profile recovery after a burst of kiosk crashes, never student data."""
import os
from pathlib import Path
import subprocess
import sys
import time

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from morsepi.storage.durable_storage import atomic_write_json, read_json, station_transaction


def record_failure(home, result, now=None, browser_running=False, manual=False):
    home = Path(home).resolve()
    now = time.time() if now is None else now
    state_dir = home / ".local/state/morsepi-browser"
    state_path = state_dir / "recovery.json"
    with station_transaction(state_dir):
        state = read_json(state_path, {}, dict)
        if result not in {"signal", "core-dump", "exit-code"}:
            return state
        failures = [t for t in state.get("failures", []) if 0 <= now - t < 300]
        failures.append(now)
        state.update(failures=failures[-3:], updated_at=now, last_result=result)
        if (manual or (len(failures) >= 3 and not state.get("attempted"))) and not browser_running:
            profile = home / ".config/chromium"
            if profile.is_symlink() or profile.resolve().parent != (home / ".config").resolve():
                raise RuntimeError("Refusing unexpected browser profile path")
            if profile.is_dir():
                backup = home / ".config" / f"chromium-recovery-{time.time_ns()}"
                # Persist the one-shot guard before any rename, including across power loss.
                state.update(attempted=True, status="preserving-profile")
                atomic_write_json(state_path, state)
                profile.rename(backup)
                state.update(status="fresh-profile-requested", preserved_profile=backup.name)
        elif state.get("attempted"):
            state["status"] = "owner-review-required"
        atomic_write_json(state_path, state)
        return state


def verify_browser_stable():
    previous = None
    for _ in range(10):
        time.sleep(1)
        result = subprocess.run(
            ["systemctl", "--user", "show", "morse-station-browser.service", "-p", "MainPID", "--value"],
            capture_output=True, text=True, check=True, timeout=5)
        pid = result.stdout.strip()
        if not pid.isdigit() or int(pid) == 0 or (previous is not None and pid != previous):
            raise RuntimeError("Browser did not remain stable after repair")
        if Path(f"/proc/{pid}/comm").read_text().strip() != "chromium":
            raise RuntimeError("Kiosk launcher has not reached Chromium")
        previous = pid


def main():
    if sys.argv[1:] == ["--repair"]:
        subprocess.run(["systemctl", "--user", "stop", "morse-station-browser.service"], check=True, timeout=30)
        try:
            running = subprocess.run(["pgrep", "-u", str(os.getuid()), "-x", "chromium"], stdout=subprocess.DEVNULL, timeout=5).returncode == 0
            if running:
                raise RuntimeError("Another Chromium process is running; profile not changed")
            record_failure(Path.home(), "exit-code", manual=True)
        finally:
            subprocess.run(["systemctl", "--user", "start", "morse-station-browser.service"], check=True, timeout=30)
        verify_browser_stable()
        return
    result = os.environ.get("SERVICE_RESULT", "success")
    # Timeout normally means missing display/app prerequisites, not bad profile.
    if result not in {"signal", "core-dump", "exit-code"}:
        return
    if os.environ.get("EXIT_CODE") == "exited" and os.environ.get("EXIT_STATUS") == "1":
        return
    running = subprocess.run(["pgrep", "-u", str(os.getuid()), "-x", "chromium"],
                             stdout=subprocess.DEVNULL, timeout=5).returncode == 0
    record_failure(Path.home(), result, browser_running=running)


if __name__ == "__main__":
    main()
