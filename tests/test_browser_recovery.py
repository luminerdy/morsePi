from pathlib import Path
import tempfile
import unittest
from unittest import mock
from scripts.browser_recovery import record_failure


class BrowserRecoveryTests(unittest.TestCase):
    def test_one_recovery_preserves_profile_and_never_touches_student_data(self):
        with tempfile.TemporaryDirectory() as root:
            home = Path(root)
            profile = home / ".config/chromium"
            profile.mkdir(parents=True)
            (profile / "Preferences").write_text("original")
            data = home / "morse-station/data"
            data.mkdir(parents=True)
            (data / "progress.json").write_text("keep")
            for t in (100, 110):
                record_failure(home, "signal", t)
                self.assertTrue(profile.exists())
            state = record_failure(home, "signal", 120)
            self.assertTrue(state["attempted"])
            self.assertEqual((home / ".config" / state["preserved_profile"] / "Preferences").read_text(), "original")
            profile.mkdir()
            self.assertEqual(record_failure(home, "signal", 130)["status"], "owner-review-required")
            self.assertTrue(profile.exists())
            self.assertEqual((data / "progress.json").read_text(), "keep")

    def test_failed_rename_still_records_one_shot_guard(self):
        with tempfile.TemporaryDirectory() as root:
            profile = Path(root) / ".config/chromium"
            profile.mkdir(parents=True)
            record_failure(root, "signal", 100)
            record_failure(root, "signal", 110)
            with mock.patch.object(Path, "rename", side_effect=OSError("busy")):
                with self.assertRaises(OSError):
                    record_failure(root, "signal", 120)
            self.assertEqual(record_failure(root, "signal", 130)["status"], "owner-review-required")
            self.assertTrue(profile.exists())

    def test_normal_stops_sparse_failures_and_running_browser_do_not_recover(self):
        with tempfile.TemporaryDirectory() as root:
            profile = Path(root) / ".config/chromium"
            profile.mkdir(parents=True)
            for result, t in [("success", 1), ("timeout", 2), ("signal", 3), ("signal", 400)]:
                self.assertFalse(record_failure(root, result, t).get("attempted"))
            record_failure(root, "signal", 410)
            self.assertFalse(record_failure(root, "signal", 420, browser_running=True).get("attempted"))
            self.assertTrue(profile.exists())
