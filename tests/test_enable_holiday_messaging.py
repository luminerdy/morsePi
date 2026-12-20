import json
import tempfile
import unittest
from pathlib import Path

from scripts.enable_holiday_messaging import enable_holiday_messaging


class EnableHolidayMessagingTests(unittest.TestCase):
    def test_activation_backs_up_preserves_config_and_is_idempotent(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "station_config.json"
            original = {"station_id": "test-station", "students": ["test"], "admin_pin": "unchanged"}
            path.write_text(json.dumps(original), encoding="utf-8")
            result = enable_holiday_messaging(path)
            self.assertEqual(original, json.loads(Path(result["backup_path"]).read_text()))
            self.assertEqual(dict(original, holiday_messaging_enabled=True), json.loads(path.read_text()))
            self.assertFalse(enable_holiday_messaging(path)["changed"])
            self.assertEqual(1, len(list((path.parent / "config_backups").glob("*.json"))))

    def test_missing_identity_does_not_change_configuration(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "station_config.json"
            path.write_text("{}", encoding="utf-8")
            with self.assertRaises(ValueError):
                enable_holiday_messaging(path)
            self.assertEqual("{}", path.read_text())
