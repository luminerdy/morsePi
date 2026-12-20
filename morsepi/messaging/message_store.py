import json
from morsepi.storage.durable_storage import atomic_write_json, read_json, append_jsonl, StorageCorruption
import os
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from morsepi.morse.codec import MORSE_CODE, text_to_morse


MESSAGE_FORMAT = "morsepi-message-v1"
MESSAGE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
ALL_MESSAGE_CAPABILITY = "all-v1"
MAX_MESSAGE_WORDS = 5
MAX_MESSAGE_LETTERS = 40
MESSAGE_STATES = ("queued", "available", "opened", "decoded")


class MessageValidationError(ValueError):
    pass


def utc_now():
    return datetime.now(timezone.utc).isoformat()


def load_json(path, default=None):
    return read_json(path, default, dict)


def normalize_message_text(value, max_words=MAX_MESSAGE_WORDS, max_letters=MAX_MESSAGE_LETTERS):
    raw = str(value or "")
    unsupported = sorted({character for character in raw if character not in MESSAGE_CHARACTERS + "abcdefghijklmnopqrstuvwxyz" and not character.isspace()})
    if unsupported:
        raise MessageValidationError("Use A-Z, 0-9 and spaces only.")

    text = " ".join(raw.upper().split())
    if not text:
        raise MessageValidationError("Add at least one letter.")

    words = text.split()
    if len(words) > max_words:
        raise MessageValidationError(f"Use {max_words} words or fewer.")

    letter_count = sum(len(word) for word in words)
    if letter_count > max_letters:
        raise MessageValidationError(f"Use {max_letters} letters or numbers or fewer.")

    return text


def required_letters(text):
    return sorted({character for character in text if character != " "})


def message_mode(value="known"):
    if value not in ("known", "all"):
        raise MessageValidationError("Choose Known or All signals.")
    return value


def validate_message_text(value, allowed_letters):
    text = normalize_message_text(value)
    allowed = {str(letter).upper() for letter in allowed_letters}
    unavailable = [letter for letter in required_letters(text) if letter not in allowed]
    if unavailable:
        raise MessageValidationError(f"These letters are not ready: {' '.join(unavailable)}.")
    return text


def message_tiles(text):
    return [
        {
            "index": index,
            "letter": character,
            "morse": text_to_morse(character),
            "space": character == " ",
        }
        for index, character in enumerate(text)
    ]


def available_words(word_bank, allowed_letters):
    allowed = {str(letter).upper() for letter in allowed_letters}
    return [
        word
        for word in word_bank
        if word and all(character in allowed for character in word)
    ]


def draft_path(data_dir, student_id):
    return Path(data_dir) / "students" / student_id / "message_draft.json"


def inbox_dir(data_dir, student_id):
    return Path(data_dir) / "students" / student_id / "message_inbox"


def outbox_dir(data_dir, student_id):
    return Path(data_dir) / "students" / student_id / "message_outbox"


def events_path(data_dir, student_id):
    return Path(data_dir) / "students" / student_id / "message_events.jsonl"


def new_draft(sender_student_id, recipient_student_id=""):
    return {
        "format": "morsepi-message-draft-v1",
        "draft_id": uuid4().hex,
        "sender_student_id": sender_student_id,
        "recipient_student_id": recipient_student_id,
        "text": "",
        "updated_at": utc_now(),
    }


def load_draft(data_dir, student_id):
    loaded = load_json(draft_path(data_dir, student_id), {})
    if not isinstance(loaded, dict) or loaded.get("sender_student_id") != student_id:
        return new_draft(student_id)
    return loaded


def save_draft(data_dir, draft):
    saved = dict(draft)
    saved["updated_at"] = utc_now()
    atomic_write_json(draft_path(data_dir, saved["sender_student_id"]), saved)
    draft.update(saved)
    return saved


def clear_draft(data_dir, student_id, recipient_student_id=""):
    return save_draft(data_dir, new_draft(student_id, recipient_student_id))


def create_message(
    sender_student_id,
    recipient_student_id,
    station_id,
    text,
    allowed_letters,
    sender_student_uuid="",
    recipient_student_uuid="",
    mode=None,
):
    if mode is not None:
        message_mode(mode)
    normalized = validate_message_text(text, allowed_letters)
    now = utc_now()
    message = {
        "format": MESSAGE_FORMAT,
        "message_id": uuid4().hex,
        "sender_student_id": sender_student_id,
        "sender_station_id": station_id,
        "recipient_student_id": recipient_student_id,
        "text": normalized,
        "required_letters": required_letters(normalized),
        "created_at": now,
        "state": "available",
        "available_at": now,
        "opened_at": "",
        "decoded_at": "",
        "decode": {
            "solved_positions": [],
            "revealed_positions": [],
            "hint_levels": {},
        },
    }
    if sender_student_uuid:
        message["sender_student_uuid"] = str(sender_student_uuid)
    if recipient_student_uuid:
        message["recipient_student_uuid"] = str(recipient_student_uuid)
    if mode is not None:
        message["mode"] = mode
    return message


def message_copy_path(directory, message_id):
    safe_id = str(message_id or "").lower()
    if len(safe_id) != 32 or any(character not in "0123456789abcdef" for character in safe_id):
        raise MessageValidationError("Invalid message ID.")
    return Path(directory) / f"{safe_id}.json"


def save_message_copy(directory, message):
    path = message_copy_path(directory, message.get("message_id"))
    # Never let a sync/retry overwrite damaged evidence with a fresh copy.
    load_json(path)
    atomic_write_json(path, message)
    return path


def deliver_local_message(data_dir, message):
    message_id = message["message_id"]
    out_path = message_copy_path(outbox_dir(data_dir, message["sender_student_id"]), message_id)
    in_path = message_copy_path(inbox_dir(data_dir, message["recipient_student_id"]), message_id)

    if not out_path.exists():
        atomic_write_json(out_path, message)
    if not in_path.exists():
        atomic_write_json(in_path, message)
    return message


def load_message(directory, message_id):
    try:
        path = message_copy_path(directory, message_id)
    except MessageValidationError:
        return None
    loaded = load_json(path)
    if not isinstance(loaded, dict) or loaded.get("format") != MESSAGE_FORMAT:
        return None
    return loaded


def list_messages(directory):
    directory = Path(directory)
    messages = []
    if not directory.exists():
        return messages

    for path in directory.glob("*.json"):
        try:
            loaded = load_json(path)
        except StorageCorruption:
            # Individual messages are optional to practice. Direct reads remain
            # strict, so sync cannot mistake damage for a missing message.
            report = directory / "quarantine" / f"{path.name}.issue.json"
            if not report.exists():
                atomic_write_json(report, {
                    "detected_at": utc_now(), "operation": "list_messages",
                    "file": path.name, "reason": "unreadable-message",
                })
            continue
        if isinstance(loaded, dict) and loaded.get("format") == MESSAGE_FORMAT:
            messages.append(loaded)
    return sorted(messages, key=lambda item: str(item.get("created_at", "")), reverse=True)


def message_recovery_count(data_dir):
    """Count message files with preserved evidence, including manual recovery."""
    affected = set()
    for directory in (Path(data_dir) / "students").glob("*/message_*/quarantine"):
        for path in directory.iterdir():
            if path.is_file() and ".json." in path.name:
                affected.add((str(directory), path.name.split(".json.")[0]))
    return len(affected)


def decode_state(message):
    state = message.get("decode")
    if not isinstance(state, dict):
        state = {}
    return {
        "solved_positions": sorted({int(index) for index in state.get("solved_positions", []) if str(index).isdigit()}),
        "revealed_positions": sorted({int(index) for index in state.get("revealed_positions", []) if str(index).isdigit()}),
        "hint_levels": {
            str(index): max(0, min(3, int(level)))
            for index, level in state.get("hint_levels", {}).items()
            if str(index).isdigit()
        },
    }


def letter_positions(message):
    return [index for index, character in enumerate(message.get("text", "")) if character != " "]


def next_unsolved_position(message):
    solved = set(decode_state(message)["solved_positions"])
    return next((index for index in letter_positions(message) if index not in solved), None)


def decoded_words(message):
    solved = set(decode_state(message)["solved_positions"])
    display = "".join(
        character if character == " " or index in solved else "_"
        for index, character in enumerate(message.get("text", ""))
    )
    return display.split(" ") if display else []


def open_message(message):
    updated = dict(message)
    if updated.get("state") == "available":
        updated["state"] = "opened"
        updated["opened_at"] = utc_now()
    return updated


def answer_message(message, position, answer):
    updated = dict(message)
    state = decode_state(updated)
    expected_position = next_unsolved_position(updated)
    if expected_position is None:
        return updated, {"correct": True, "completed": True, "position": None}
    if int(position) != expected_position:
        raise MessageValidationError("Answer the highlighted letter first.")

    normalized_answer = str(answer or "").strip().upper()[:1]
    expected = updated["text"][expected_position]
    correct = normalized_answer == expected
    if correct:
        state["solved_positions"] = sorted(set(state["solved_positions"]) | {expected_position})

    updated["decode"] = state
    completed = next_unsolved_position(updated) is None
    if completed and updated.get("state") != "decoded":
        updated["state"] = "decoded"
        updated["decoded_at"] = utc_now()

    return updated, {
        "correct": correct,
        "completed": completed,
        "position": expected_position,
        "expected": expected,
        "answer": normalized_answer,
    }


def advance_hint(message, position):
    updated = dict(message)
    state = decode_state(updated)
    expected_position = next_unsolved_position(updated)
    if expected_position is None or int(position) != expected_position:
        raise MessageValidationError("Use a hint on the highlighted letter.")

    key = str(expected_position)
    level = min(3, state["hint_levels"].get(key, 0) + 1)
    state["hint_levels"][key] = level
    revealed = False
    completed = False
    if level >= 3:
        state["solved_positions"] = sorted(set(state["solved_positions"]) | {expected_position})
        state["revealed_positions"] = sorted(set(state["revealed_positions"]) | {expected_position})
        revealed = True

    updated["decode"] = state
    completed = next_unsolved_position(updated) is None
    if completed and updated.get("state") != "decoded":
        updated["state"] = "decoded"
        updated["decoded_at"] = utc_now()

    return updated, {
        "level": level,
        "position": expected_position,
        "morse": text_to_morse(updated["text"][expected_position]) if level >= 2 else "",
        "revealed": revealed,
        "completed": completed,
    }


def append_event(data_dir, student_id, event):
    record = dict(event)
    record.setdefault("timestamp", utc_now())
    path = events_path(data_dir, student_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    append_jsonl(path, record)
    return record


def choice_letters(target, active_letters, seed_value=""):
    import random

    active = sorted({str(letter).upper() for letter in active_letters if str(letter).upper() in MORSE_CODE})
    others = [letter for letter in active if letter != target]
    randomizer = random.Random(f"{seed_value}:{target}")
    choices = [target] + randomizer.sample(others, min(3, len(others)))
    randomizer.shuffle(choices)
    return choices
