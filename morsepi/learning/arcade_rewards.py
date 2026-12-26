"""Station-local, daily arcade allowance. Caller holds station_transaction.

Short prepaid leases prevent refreshes, crashes, or client-supplied elapsed time
from restoring spent time. At most five seconds are lost when leaving a game.
"""
import math
from uuid import uuid4

from morsepi.storage.durable_storage import read_json, atomic_write_json, StorageCorruption

DAILY_SECONDS = 300
LEASE_SECONDS = 5


def allowance(path, day, completed):
    state = read_json(path, None, dict)
    if state is not None:
        valid = (isinstance(state.get("day"), str)
                 and type(state.get("earned")) is bool
                 and type(state.get("remaining")) is int
                 and 0 <= state["remaining"] <= DAILY_SECONDS
                 and isinstance(state.get("token"), str)
                 and type(state.get("until")) in (float, int)
                 and math.isfinite(state["until"]))
        if not valid:
            raise StorageCorruption("Damaged arcade allowance; recovery needed")
    if state is None or state["day"] != day:
        state = dict(day=day, earned=False, remaining=0, token="", until=0)
    if completed and not state["earned"]:
        state.update(earned=True, remaining=DAILY_SECONDS)
    atomic_write_json(path, state)
    return state


def lease(path, day, completed, now, token=None):
    state = allowance(path, day, completed)
    if token is not None and token != state["token"]:
        return None
    # Starting twice (or retrying a lost response) returns the already-paid lease.
    if state["until"] <= now:
        seconds = min(LEASE_SECONDS, state["remaining"])
        if not seconds:
            return None
        state["remaining"] -= seconds
        state["until"] = now + seconds
        if token is None:
            state["token"] = uuid4().hex
        atomic_write_json(path, state)
    return dict(token=state["token"], seconds=max(0, state["until"] - now),
                remaining=state["remaining"])
