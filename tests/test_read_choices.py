import random
import unittest

from morsepi.learning.read_choices import code_distance, read_choices


class ReadChoiceTests(unittest.TestCase):
    def test_listen_uses_listen_strength_not_read_strength(self):
        letters = list("HSVIETOKA")
        progress = {letter: {"read": {"strength": 0}, "listen": {"strength": 1}} for letter in letters}
        progress["T"]["listen"]["strength"] = 0
        before = [read_choices("H", letters, progress, random.Random(seed), mode="listen") for seed in range(300)]
        for letter in letters:
            progress[letter]["read"]["strength"] = 1
        after = [read_choices("H", letters, progress, random.Random(seed), mode="listen") for seed in range(300)]
        self.assertEqual(before, after)
        self.assertGreater(sum("T" in choices for choices in before), sum("E" in choices for choices in before))
        self.assertLess(sum("T" in choices for choices in before), 300)

    def test_pattern_distance_counts_single_symbol_changes(self):
        self.assertEqual(code_distance("...", "...."), 1)
        self.assertEqual(code_distance(".-", ".."), 1)
        self.assertEqual(code_distance(".-", ".-"), 0)

    def test_similar_patterns_and_varied_weakness_weighted_letters(self):
        letters = list("HSV IETOKA".replace(" ", ""))
        progress = {letter: {"read": {"strength": 1}, "send": {"strength": 0}} for letter in letters}
        for letter in "TO":
            progress[letter]["read"]["strength"] = 0
        counts = dict.fromkeys(letters, 0)
        for seed in range(600):
            choices = read_choices("H", letters, progress, random.Random(seed))
            self.assertTrue(set("HSVI").issubset(choices))
            self.assertEqual(len(set(choices)), 6)
            for letter in choices:
                counts[letter] += 1
        self.assertGreater(counts["T"], counts["E"])
        self.assertGreater(counts["O"], counts["K"])
        self.assertLess(counts["T"], 600)
        self.assertTrue(all(counts[letter] > 0 for letter in letters))

    def test_starter_set_all_six_and_smaller_sets_never_add_locked_letters(self):
        for letters in [list("ETANIM"), list("ETA"), ["E", "E"]]:
            choices = read_choices("E", letters, {}, random.Random(2))
            self.assertEqual(set(choices), set(letters))
            self.assertEqual(len(choices), len(set(letters)))

    def test_answer_position_varies(self):
        positions = {read_choices("E", list("ETANIMSO"), {}, random.Random(seed)).index("E") for seed in range(30)}
        self.assertGreater(len(positions), 3)

    def test_rejects_inactive_target(self):
        with self.assertRaises(ValueError):
            read_choices("Z", list("ETANIM"), {})
