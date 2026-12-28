"""Per-student island observations. Never used to award practice credit."""
from collections import Counter
from datetime import date
import logging
from string import ascii_uppercase

from morsepi.storage.durable_storage import atomic_write_json, read_json, StorageCorruption


FILE = "island_stats.json"
ACTIVITIES = ("explore", "fish", "plant", "water", "pick", "bake", "nature", "lighthouse")
ERRORS = (OSError, StorageCorruption, ValueError, TypeError, KeyError, AttributeError)


def record(directory, day, *, letter=None, correct=None, activity=None):
    """Called under the island request lock. Failed statistics must never block play."""
    if not letter and activity not in ACTIVITIES:
        return
    path = directory / FILE
    try:
        days = read_json(path, {}, dict)
        row = days.setdefault(day, {})
        if letter:
            counts = row.setdefault("letters", {}).setdefault(letter, {
                "first": int(correct), "correct": 0, "tries": 0,
            })
            counts["correct"] += int(correct)
            counts["tries"] += 1
        if activity in ACTIVITIES:
            row[activity] = row.get(activity, 0) + 1
        atomic_write_json(path, {key: days[key] for key in sorted(days)[-90:]})
    except ERRORS:
        logging.getLogger(__name__).warning("Island statistics could not be saved", exc_info=True)


def period(rows):
    totals = Counter()
    letters = {}
    for row in rows:
        for action in ACTIVITIES:
            totals[action] += int(row.get(action, 0))
        for letter, score in row.get("letters", {}).items():
            if letter in ascii_uppercase and len(letter) == 1:
                bucket = letters.setdefault(letter, Counter())
                bucket["days"] += 1
                for key in ("first", "correct", "tries"):
                    bucket[key] += int(score[key])
    return dict(days=len(rows), activities=dict(totals), letters=letters,
                **{key: sum(score[key] for score in letters.values())
                   for key in ("first", "tries", "correct")},
                prompts=sum(score["days"] for score in letters.values()))


def summary(directory, today=None):
    today = today or date.today()
    try:
        days = read_json(directory / FILE, {}, dict)
        ages = {(today - date.fromisoformat(day)).days: row for day, row in days.items()}
        if not ages:
            return {}
        def window(start, end):
            return period([row for age, row in ages.items() if start <= age < end])
        return dict(as_of=today.isoformat(), last_played=max(days),
                    week=window(0, 7), previous=window(7, 14), month=window(0, 30))
    except ERRORS:
        logging.getLogger(__name__).warning("Island statistics unavailable", exc_info=True)
        return {}
