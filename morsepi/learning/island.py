"""One saved island per local student. Routes hold the station transaction."""
from time import time

from morsepi.learning import island_nature, island_rewards
from morsepi.morse.codec import MORSE_CODE
from morsepi.storage.durable_storage import atomic_write_json, read_json, StorageCorruption

FRIENDS = ("Pip", "Clover", "Honey", "Pebble", "Skipper", "Bubble",
           "Fern", "Fig", "Moss", "Ember", "Comet", "Nova")
RELICS = ("Sun coin", "Jade leaf", "Honey star", "Pink pearl", "Sea glass", "Moon shell",
          "Amber seed", "Rain crystal", "Forest crown", "Fire opal", "Sky compass", "Dragon egg")
PLACES = ("Daisy Meadow", "Pearl Cove", "Fern Woods", "Dragon Peak")
COSTS = (0, 30, 60, 100)
DECOR = ("Blue", "Berry", "Mint", "Gold")
RAKE, SEED, SPROUT, RIPE, GROWING, FLOWER, RIPENING = range(7)
GROW_SECONDS = 60
RIPEN_SECONDS = 120
SNACK_SECONDS = 600


def known_letters(active, progress):
    """Require repeated correct keying, including for the starter letters."""
    return [c for c in active if c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" and
            sum(progress.get(c, {}).get(mode, {}).get("correct", 0)
                for mode in ("send", "echo", "learn")) >= 5]


def beacon_prompt(state, letters):
    if not letters:
        return "", 0
    word = next((word for word in ("HOME", "SAFE", "PORT", "GO", "IN")
                 if set(word).issubset(letters)), "".join(letters[:3]))
    sent = state["beacon_sent"]
    return word, len(sent) if word.startswith(sent) and len(sent) < len(word) else 0


def lights(state):
    return [count >= 6 and (i != 0 or state["hearts"] > 0)
            and (i != 1 or state["caught"]) for i, count in enumerate(state["finds"])]


def advance(state, now):
    """Resolve only unattended growth. Dry flowers and ripe fruit wait indefinitely."""
    for i, stage in enumerate(state["garden"]):
        if stage in (GROWING, RIPENING) and now >= state["due"][i]:
            state["garden"][i] = FLOWER if stage == GROWING else RIPE
            state["due"][i] = 0


def load(path):
    state = read_json(path, None, dict)
    if state is None:
        state = dict(revision=0, coins=0, energy=3, bonus="", open=1, finds=[0]*4,
                    garden=0, berries=0, fish=0, roofs=[0], roof=0, buddy=-1)
    # Preserve the old single crop in the first bed, including ripe fruit.
    if type(state.get("garden")) is int and state["garden"] in range(3):
        state["garden"] = [(0, 2, 3)[state["garden"]], 0, 0]
    state.setdefault("seeds", 3)
    state.setdefault("bait", 4)
    state.setdefault("due", [0, 0, 0])
    state.setdefault("snack_at", 0)
    state.setdefault("hearts", 0)
    state.setdefault("caught", bool(state.get("fish")))
    state.setdefault("beacon", False)
    state.setdefault("beacon_sent", "")
    state.setdefault("mail", island_rewards.empty())
    state.setdefault("stars", [])
    state.setdefault("gift_day", "")
    state.setdefault("discovery_day", "")
    state.setdefault("daily_boxes", int(bool(state.get("bonus"))))
    state.setdefault("bag", [])
    state.setdefault("gold_beds", [False]*3)
    for key in ("opened", *island_rewards.PRIZES):
        state.setdefault(key, 0)
    valid = (all(type(state.get(k)) is int and state[k] >= 0 for k in
                 ("revision", "coins", "energy", "berries", "fish", "seeds", "bait"))
             and isinstance(state.get("bonus"), str)
             and isinstance(state["gift_day"], str) and isinstance(state["discovery_day"], str)
             and island_rewards.valid(state["mail"])
             and isinstance(state["stars"], list)
             and all(type(i) is int and i in range(len(island_nature.CARDS)) for i in state["stars"])
             and len(set(state["stars"])) == len(state["stars"])
             and all(type(state[k]) is int and state[k] >= 0
                     for k in ("daily_boxes", "opened", *island_rewards.PRIZES))
             and state["gold"] <= state["seeds"] and state["star"] <= state["bait"]
             and isinstance(state["gold_beds"], list) and len(state["gold_beds"]) == 3
             and all(type(x) is bool for x in state["gold_beds"])
             and isinstance(state["bag"], list) and all(x in island_rewards.PRIZES for x in state["bag"])
             and len(set(state["bag"])) == len(state["bag"]) and island_rewards.surprises(state) >= 0
             and type(state["caught"]) is bool and type(state["beacon"]) is bool
             and isinstance(state["beacon_sent"], str)
             and state.get("open") in range(1, 5)
             and isinstance(state.get("garden"), list) and len(state["garden"]) == 3
             and all(type(n) is int and n in range(7) for n in state["garden"])
             and isinstance(state["due"], list) and len(state["due"]) == 3
             and all(type(n) is int and n >= 0 for n in [*state["due"], state["snack_at"], state["hearts"]])
             and isinstance(state.get("finds"), list) and len(state["finds"]) == 4
             and all(type(n) is int and n >= 0 for n in state["finds"])
             and isinstance(state.get("roofs"), list) and state.get("roof") in state["roofs"]
             and all(i in range(4) for i in state["roofs"]) and state.get("buddy") in range(-1, 12))
    if not valid:
        raise StorageCorruption("Island save needs recovery")
    # Earlier versions unlocked pages by trip count alone. Keep every visible page.
    state.setdefault("pages", sum(sum(state["finds"]) >= n for n in island_nature.OLD_TRIPS))
    if type(state["pages"]) is not int or not 0 <= state["pages"] <= len(island_nature.CARDS):
        raise StorageCorruption("Island journal needs recovery")
    advance(state, int(time()))
    return state


def clue(state, place, letters):
    index = sum(state["finds"]) + place
    return letters[index % len(letters)]


def act(path, state, action, choice, letters, daily, answer, *, unlimited=False, earned=None):
    now = int(time())
    advance(state, now)
    def pay(amount):
        if state["coins"] < amount:
            raise ValueError(f"You need {amount - state['coins']} more coins.")
        state["coins"] -= amount

    if action == "nature":
        note = island_nature.identify(state, choice, answer)
    elif action == "mail" and earned is not None:
        note = island_rewards.collect(state, earned, daily["date"])
    elif action == "unwrap" and choice == 0:
        note = island_rewards.unwrap(state, daily["date"])
    elif action == "beacon":
        if state["beacon"] or not all(lights(state)):
            raise ValueError("The lighthouse needs four lights and can only be lit once.")
        word, index = beacon_prompt(state, letters)
        if not word or answer != MORSE_CODE[word[index]]:
            raise ValueError("Try that letter again on the telegraph key.")
        state["beacon_sent"] = word[:index+1]
        if index+1 == len(word):
            state["beacon"] = True
            state["coins"] += 50
            note = "The boat is home! You earned 50 coins."
        else:
            note = "Signal received! Send the next letter."
    elif action == "claim":
        if not daily["completed"] or state["bonus"] == daily["date"]:
            raise ValueError("Finish a new Daily Mission for another supply drop.")
        state.update(bonus=daily["date"], coins=state["coins"]+100, energy=state["energy"]+6)
        state["daily_boxes"] += 1
        note = "Supply drop! 100 coins and 6 expeditions."
    elif action in ("buySeeds", "buyBait"):
        item, price = ("seeds", 2) if action == "buySeeds" else ("bait", 1)
        pay(price)
        state[item] += 1
        note = "One seed added!" if item == "seeds" else "One bait added!"
    elif action == "forage":
        if state["coins"] or state["bait"] or state["seeds"]:
            raise ValueError("Use your supplies first.")
        state["bait"] = 1
        note = "Found a worm! Try the pier."
    elif action == "snack":
        if state["buddy"] < 0 or now < state["snack_at"]:
            raise ValueError("No snack needed right now.")
        if not state["berries"]:
            raise ValueError("Pick a berry in the garden first.")
        state["berries"] -= 1
        state["hearts"] += 1
        state["snack_at"] = now + SNACK_SECONDS
        state["coins"] += 5
        note = f'{FRIENDS[state["buddy"]]} shared 5 coins! You earned a heart.'
    elif action in ("rake", "plant", "water", "pick") and choice in range(3):
        stage = state["garden"][choice]
        if stage in (GROWING, RIPENING):
            raise ValueError("Still growing. Check the timer on this bed.")
        if action != {RAKE:"rake", SEED:"plant", SPROUT:"water", FLOWER:"water", RIPE:"pick"}[stage]:
            raise ValueError("Check the tool shown on this bed.")
        if stage == RAKE:
            following, note = SEED, "Soil ready! Drag a seed here."
        elif stage == SEED:
            if not state["seeds"]:
                raise ValueError("Buy a seed at the market.")
            state["seeds"] -= 1
            following, note = SPROUT, "Planted! Bring the watering can."
            if state["gold"]:
                state["gold"] -= 1
                state["gold_beds"][choice] = True
                note = "Golden seed! Water it to grow four berries."
        elif stage == SPROUT:
            state["due"][choice] = now + GROW_SECONDS
            following, note = GROWING, "Watch for flowers in 1 minute. Water them again!"
        elif stage == FLOWER:
            state["due"][choice] = now + RIPEN_SECONDS
            following, note = RIPENING, "Berries in 2 minutes! Try a fishing trip."
        else:
            amount = 4 if state["gold_beds"][choice] else 2
            state["gold_beds"][choice] = False
            state["berries"] += amount
            following, note = RAKE, f"Picked {amount} berries! Bake a tart or share a snack."
        state["garden"][choice] = following
    elif action == "fish":
        if not state["bait"]:
            raise ValueError("Get bait at the market.")
        state["bait"] -= 1
        state["fish"] += 1
        state["caught"] = True
        note = "Caught a silverfin! Trade it at the market."
        if state["star"]:
            state["star"] -= 1
            state["fish"] += 1
            note = "Star bait! Two silverfin in one catch!"
    elif action in ("sell", "bake"):
        item, count, price = ("fish", 1, 4) if action == "sell" else ("berries", 2, 6)
        if state[item] < count:
            raise ValueError("Catch a fish first." if item == "fish" else "Pick 2 berries first.")
        state[item] -= count
        state["coins"] += price
        note = f"Sold a {'silverfin' if item == 'fish' else 'berry tart'} for {price} coins!"
    elif action == "roof" and choice in range(4):
        if choice not in state["roofs"]:
            pay(20)
            state["roofs"].append(choice)
        state["roof"] = choice
        note = f"{DECOR[choice]} roof fitted!"
    elif action == "buddy" and choice in range(12) and state["finds"][choice//3] > 2*(choice%3):
        state["buddy"] = choice
        note = f"{FRIENDS[choice]} moved in!"
    elif action == "unlock" and choice == state["open"] and choice < 4:
        if choice == 3 and len(letters) < 8:
            raise ValueError("Practice sending 8 letters to reach Dragon Peak.")
        pay(COSTS[choice])
        state["open"] += 1
        note = f"Welcome to {PLACES[choice]}!"
    elif action == "explore" and choice in range(state["open"]):
        if not unlimited and not state["energy"]:
            raise ValueError("Finish Daily to earn more expeditions.")
        if not letters or answer != MORSE_CODE[clue(state, choice, letters)]:
            raise ValueError("Try that signal again. You still have your expedition!")
        n = state["finds"][choice]
        state["finds"][choice] += 1
        island_nature.discover(state, daily["date"])
        if not unlimited:
            state["energy"] -= 1
        state["coins"] += 10
        item = choice*3 + n//2
        if n >= 6:
            state["coins"] += 15
            note = "Found a hidden cache! 25 coins."
        elif n % 2:
            note = f"Found the {RELICS[item]} and 10 coins!"
        else:
            state["buddy"] = item
            note = f"Rescued {FRIENDS[item]}! You earned 10 coins."
        if state["maps"]:
            state["maps"] -= 1
            state["coins"] += 10
            note += " Treasure map bonus! 10 extra coins."
    else:
        raise ValueError("Choose an available island activity.")
    state["revision"] += 1
    atomic_write_json(path, state)
    return note
