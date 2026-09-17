"""Recognition distractors drawn only from the student's active letter set."""
import random

from morsepi.morse.codec import MORSE_CODE


def code_distance(left, right):
    """Count symbol insertions, removals, or substitutions between patterns."""
    row = list(range(len(right) + 1))
    for i, symbol in enumerate(left, 1):
        next_row = [i]
        for j, other in enumerate(right, 1):
            next_row.append(min(next_row[-1] + 1, row[j] + 1,
                                row[j - 1] + (symbol != other)))
        row = next_row
    return row[-1]


def read_choices(target, active_letters, progress, rng=None, mode="read"):
    rng = rng or random
    pool = list(dict.fromkeys(letter for letter in active_letters if letter in MORSE_CODE))
    if target not in pool:
        raise ValueError("Read target must be an active letter")
    others = [letter for letter in pool if letter != target]
    rng.shuffle(others)

    def strength(letter):
        return progress.get(letter, {}).get(mode, {}).get("strength", 0.0)

    def distance(letter):
        return code_distance(MORSE_CODE[target], MORSE_CODE[letter])

    similar = sorted(others, key=lambda letter: (distance(letter), strength(letter)))[:3]
    remaining = [letter for letter in others if letter not in similar]
    weak = []
    # Sample without replacement: weaker letters get a boost, not reserved seats.
    for _ in range(min(2, len(remaining))):
        weights = [1 + 2 * (1 - max(0, min(1, strength(letter)))) for letter in remaining]
        letter = rng.choices(remaining, weights=weights, k=1)[0]
        weak.append(letter)
        remaining.remove(letter)
    choices = [target, *similar, *weak]
    rng.shuffle(choices)
    return choices
