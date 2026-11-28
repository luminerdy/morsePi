import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from morsepi.messaging.message_store import (
    create_message, save_message_copy, list_messages, load_message,
    inbox_dir, message_recovery_count,
)
from morsepi.storage.durable_storage import StorageCorruption


class MessageRecoveryTests(unittest.TestCase):
    def test_bad_messages_do_not_hide_valid_messages_or_destroy_evidence(self):
        with tempfile.TemporaryDirectory() as root:
            directory = inbox_dir(root, "student")
            good = create_message("sender", "student", "station", "E", ["E"])
            save_message_copy(directory, good)
            for index, raw in enumerate([b"", b'{"format":', b"[]", b"\xff"]):
                (directory / f"{index:032x}.json").write_bytes(raw)
            for _ in range(2):
                self.assertEqual(list_messages(directory), [good])
            self.assertEqual(message_recovery_count(root), 4)
            self.assertEqual(len(list((directory / "quarantine").glob("*.corrupt"))), 4)
            self.assertEqual(len(list((directory / "quarantine").glob("*.issue.json"))), 4)
            self.assertEqual((directory / f"{0:032x}.json").read_bytes(), b"")
            with self.assertRaises(StorageCorruption):
                load_message(directory, f"{0:032x}")
            good["message_id"] = f"{0:032x}"
            with self.assertRaises(StorageCorruption):
                save_message_copy(directory, good)

    def test_failed_message_replace_keeps_original(self):
        with tempfile.TemporaryDirectory() as root:
            good = create_message("sender", "student", "station", "E", ["E"])
            save_message_copy(root, good)
            updated = dict(good, state="opened")
            with patch("morsepi.storage.durable_storage.os.replace", side_effect=OSError("interrupted")):
                with self.assertRaises(OSError):
                    save_message_copy(root, updated)
            self.assertEqual(load_message(root, good["message_id"]), good)
            self.assertEqual(list(Path(root).glob(".pending-*")), [])
