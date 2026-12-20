"""Fixed, backup-first activation for an already updated station."""
import json
import os
import sys
from pathlib import Path
from uuid import uuid4

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from morsepi.storage.paths import data_path
from morsepi.storage.durable_storage import atomic_write_json, read_json, station_transaction


def enable_holiday_messaging(config_path=None):
    path = Path(config_path) if config_path else data_path("station_config.json")
    with station_transaction(path.parent):
        config = read_json(path, None, dict)
        if not config or not config.get("station_id"):
            raise ValueError("Configure the station identity before enabling messaging.")
        if config.get("holiday_messaging_enabled") is True:
            return {"enabled": True, "changed": False}
        backup_dir = path.parent / "config_backups"
        backup_dir.mkdir(parents=True, exist_ok=True, mode=0o700)
        backup = backup_dir / f"station_config.before-holiday-{uuid4().hex}.json"
        atomic_write_json(backup, config)
        os.chmod(backup, 0o600)
        config["holiday_messaging_enabled"] = True
        atomic_write_json(path, config)
        return {"enabled": True, "changed": True, "backup_path": str(backup)}


if __name__ == "__main__":
    print(json.dumps(enable_holiday_messaging(), sort_keys=True))
