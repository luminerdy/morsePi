import json
from pathlib import Path
import tempfile
import unittest

from morsepi.learning.arcade_rewards import allowance, lease
from morsepi.storage.durable_storage import StorageCorruption


class ArcadeRewardTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.path = Path(self.temporary.name) / "arcade_rewards.json"
        self.day = "2026-12-25"

    def test_practice_required_and_reward_granted_once(self):
        self.assertIsNone(lease(self.path, self.day, False, 100))
        result = lease(self.path, self.day, True, 100)
        self.assertEqual(result["remaining"], 295)
        self.assertEqual(allowance(self.path, self.day, True)["remaining"], 295)
        self.assertEqual(allowance(self.path, self.day, False)["remaining"], 295)

    def test_refresh_retry_and_restart_reuse_paid_lease(self):
        first = lease(self.path, self.day, True, 100)
        retry = lease(self.path, self.day, True, 102)
        self.assertEqual(retry["token"], first["token"])
        self.assertEqual(retry["remaining"], 295)
        self.assertEqual(retry["seconds"], 3)
        renewed = lease(self.path, self.day, True, 105, first["token"])
        self.assertEqual(renewed["remaining"], 290)

    def test_exhaustion_cannot_reearn(self):
        for index in range(60):
            result = lease(self.path, self.day, True, 100 + index * 5)
            self.assertIsNotNone(result)
        self.assertEqual(result["remaining"], 0)
        self.assertIsNone(lease(self.path, self.day, True, 400))
        self.assertEqual(allowance(self.path, self.day, True)["remaining"], 0)

    def test_new_day_requires_new_mission_and_invalidates_old_token(self):
        first = lease(self.path, self.day, True, 100)
        tomorrow = "2026-12-26"
        self.assertIsNone(lease(self.path, tomorrow, False, 106, first["token"]))
        self.assertIsNone(lease(self.path, tomorrow, False, 106))
        self.assertEqual(lease(self.path, tomorrow, True, 107)["remaining"], 295)

    def test_different_students_have_separate_balances_and_tokens(self):
        first = lease(self.path, self.day, True, 100)
        other = self.path.with_name("other.json")
        self.assertIsNone(lease(other, self.day, True, 100, first["token"]))
        self.assertEqual(allowance(other, self.day, True)["remaining"], 300)

    def test_expired_token_cannot_replace_new_session(self):
        first = lease(self.path, self.day, True, 100)
        second = lease(self.path, self.day, True, 110)
        self.assertNotEqual(first["token"], second["token"])
        self.assertIsNone(lease(self.path, self.day, True, 116, first["token"]))

    def test_corrupt_storage_is_preserved_and_fails_closed(self):
        for text in ['broken', '{}', json.dumps(dict(day=self.day, earned=True, remaining=900, token="", until=0))]:
            self.path.write_text(text)
            with self.assertRaises(StorageCorruption):
                allowance(self.path, self.day, True)
            self.assertEqual(self.path.read_text(), text)
