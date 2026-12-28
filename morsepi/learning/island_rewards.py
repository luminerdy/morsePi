"""Read-only practice history translated into island mail, per local student."""
from collections import Counter
from datetime import date
from random import shuffle
from string import ascii_uppercase


PRIZES = ("gold", "star", "maps")
MAIL_LIMITS = {"blocks": 20, "days": 1, "returns": 1, "letters": 1}


def surprises(state):
    mail = state["mail"]
    return (len(mail["days"]) + len(mail["letters"]) // 3 + len(mail["returns"])
            + state["daily_boxes"] - state["opened"])


def unwrap(state, day):
    if state["gift_day"] >= day:
        raise ValueError("You opened today's gift. Come back tomorrow!")
    if surprises(state) <= 0:
        raise ValueError("No unopened presents yet. Check your practice mail.")
    if not state["bag"]:
        state["bag"] = list(PRIZES)
        shuffle(state["bag"])
    prize = state["bag"].pop()
    state[prize] += 1
    # Special supplies are included in the regular stock counts.
    if prize in ("gold", "star"):
        state["seeds" if prize == "gold" else "bait"] += 1
    state["opened"] += 1
    state["gift_day"] = day
    return "Your gifts are ready to use!"


def empty():
    return dict(blocks=0, days=[], returns=[], letters="")


def valid(paid):
    return (isinstance(paid, dict) and type(paid.get("blocks")) is int and paid["blocks"] >= 0
            and isinstance(paid.get("date", ""), str)
            and isinstance(paid.get("used", {}), dict)
            and all(k in MAIL_LIMITS and type(v) is int and 0 <= v <= MAIL_LIMITS[k]
                    for k, v in paid.get("used", {}).items())
            and isinstance(paid.get("letters"), str) and set(paid["letters"]) <= set(ascii_uppercase)
            and all(isinstance(paid.get(k), list) and all(isinstance(d, str) for d in paid[k])
                    for k in ("days", "returns")))


def earned(attempts, progress, active, starters, today, parse_time, gap, goal):
    """Count local dates, including unfinished return sessions across midnight."""
    counts = Counter()
    regular = 0
    for attempt in attempts:
        stamp = parse_time(attempt.get("timestamp"))
        if stamp is None:
            continue
        day = (stamp.astimezone() if stamp.tzinfo else stamp).date()
        if day.isoformat() <= today:
            counts[day] += 1
            if attempt.get("mode", "send") in ("send", "read", "listen", "echo", "learn"):
                regular += 1

    returns = []
    previous = start = None
    reviewed = 0
    for day, count in sorted(counts.items()):
        if previous and (day - previous).days >= gap:
            start, reviewed = day, 0
        if start:
            reviewed += count
            if reviewed >= goal:
                returns.append(start.isoformat())
                start = None
        previous = day
    due = bool(previous and (date.fromisoformat(today) - previous).days >= gap)
    remaining = goal if due else goal - reviewed if start else 0
    # The six starter letters are available on a new profile without any practice.
    unlocked = set(active).intersection(ascii_uppercase)
    advanced = unlocked.difference(starters)
    letters = "".join(c for c in ascii_uppercase if c in unlocked and (
        advanced or sum(r["correct"] for r in progress.get(c, {}).values()) >= 5))
    # Legacy progress can predate the timestamped log. Both sources include
    # regular practice, so use a floor instead of counting it twice.
    saved = sum(r.get("attempts", 0) for modes in progress.values() for r in modes.values())
    total = sum(counts.values()) + max(0, saved - regular)
    awards = dict(blocks=total // 5, letters=letters, returns=returns,
                  days=sorted(d.isoformat() for d, count in counts.items() if count >= 5))
    return awards, dict(next=5-total%5, today=counts[date.fromisoformat(today)], review=remaining)


def allowance(paid, day):
    return paid.get("used", {}) if paid.get("date", "") >= day else {}


def parcel(paid, earned, day):
    """Apply local-day limits to uncollected credit, including earlier practice."""
    used = allowance(paid, day)
    room = {k: limit-used.get(k, 0) for k,limit in MAIL_LIMITS.items()}
    pending = dict(blocks=max(0, earned["blocks"] - paid["blocks"]),
                   letters=sum(c not in paid["letters"] for c in earned["letters"]),
                   days=len(set(earned["days"]) - set(paid["days"])),
                   returns=len(set(earned["returns"]) - set(paid["returns"])))
    blocks = min(pending["blocks"], room["blocks"])
    letters = "".join(c for c in earned["letters"] if c not in paid["letters"])[:room["letters"]]
    days = min(pending["days"], room["days"])
    returns = min(pending["returns"], room["returns"])
    return dict(blocks=blocks, letters=letters, days=days, returns=returns,
                saved=any(pending[k]>room[k] for k in room),
                coins=blocks + 3*len(letters) + 10*returns, trips=days+2*returns)


def collect(state, earned, day):
    paid = state["mail"]
    gift = parcel(paid, earned, day)
    if not (gift["coins"] or gift["trips"]):
        raise ValueError("Your next parcel is still on the way.")
    used = allowance(paid, day)
    paid["used"] = {k:used.get(k,0) + (len(gift[k]) if k=="letters" else gift[k]) for k in MAIL_LIMITS}
    paid["date"] = max(day, paid.get("date", ""))
    paid["blocks"] += gift["blocks"]
    paid["letters"] += gift["letters"]
    for key in ("days", "returns"):
        unclaimed = sorted(set(earned[key]) - set(paid[key]))
        paid[key].extend(unclaimed[:gift[key]])
    state["coins"] += gift["coins"]
    state["energy"] += gift["trips"]
    state["seeds"] += gift["days"]
    state["bait"] += gift["days"]
    return "Parcel delivered! Your rewards are saved."
