"""One saved island per local student. Routes hold the station transaction."""
from morsepi.morse.codec import MORSE_CODE
from morsepi.storage.durable_storage import atomic_write_json, read_json, StorageCorruption

FRIENDS = ("Pip", "Clover", "Honey", "Pebble", "Skipper", "Bubble",
           "Fern", "Fig", "Moss", "Ember", "Comet", "Nova")
RELICS = ("Sun coin", "Jade leaf", "Honey star", "Pink pearl", "Sea glass", "Moon shell",
          "Amber seed", "Rain crystal", "Forest crown", "Fire opal", "Sky compass", "Dragon egg")
PLACES = ("Daisy Meadow", "Pearl Cove", "Fern Woods", "Dragon Peak")
COSTS = (0, 30, 60, 100)
DECOR = ("Blue", "Berry", "Mint", "Gold")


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
    valid = (all(type(state.get(k)) is int and state[k] >= 0 for k in
                 ("revision", "coins", "energy", "berries", "fish", "seeds", "bait"))
             and isinstance(state.get("bonus"), str)
             and state.get("open") in range(1, 5)
             and isinstance(state.get("garden"), list) and len(state["garden"]) == 3
             and all(type(n) is int and n in range(4) for n in state["garden"])
             and isinstance(state.get("finds"), list) and len(state["finds"]) == 4
             and all(type(n) is int and n >= 0 for n in state["finds"])
             and isinstance(state.get("roofs"), list) and state.get("roof") in state["roofs"]
             and all(i in range(4) for i in state["roofs"]) and state.get("buddy") in range(-1, 12))
    if not valid:
        raise StorageCorruption("Island save needs recovery")
    return state


def clue(state, place, letters):
    index = sum(state["finds"]) + place
    return letters[index % len(letters)]


def act(path, state, action, choice, letters, daily, answer, *, unlimited=False):
    def pay(amount):
        if state["coins"] < amount:
            raise ValueError(f"You need {amount - state['coins']} more coins.")
        state["coins"] -= amount

    if action == "claim":
        if not daily["completed"] or state["bonus"] == daily["date"]:
            raise ValueError("Finish a new Daily Mission for another supply drop.")
        state.update(bonus=daily["date"], coins=state["coins"]+100, energy=state["energy"]+6)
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
    elif action in ("rake", "plant", "water", "pick") and choice in range(3):
        stage = state["garden"][choice]
        if action != ("rake", "plant", "water", "pick")[stage]:
            raise ValueError("Check the tool shown on this bed.")
        if action == "plant":
            if not state["seeds"]:
                raise ValueError("Buy a seed at the market.")
            state["seeds"] -= 1
        if action == "pick":
            state["berries"] += 2
        state["garden"][choice] = (stage + 1) % 4
        note = ("Soil ready! Drag a seed here.", "Planted! Bring the watering can.",
                "Ripe! Drag the berries to your basket.", "Picked 2 berries!")[stage]
    elif action == "fish":
        if not state["bait"]:
            raise ValueError("Get bait at the market.")
        state["bait"] -= 1
        state["fish"] += 1
        note = "Caught a silverfin! Trade it at the market."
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
            raise ValueError("Unlock 8 practice letters to reach Dragon Peak.")
        pay(COSTS[choice])
        state["open"] += 1
        note = f"Welcome to {PLACES[choice]}!"
    elif action == "explore" and choice in range(state["open"]):
        if not unlimited and not state["energy"]:
            raise ValueError("Finish Daily to earn more expeditions.")
        if answer != MORSE_CODE[clue(state, choice, letters)]:
            raise ValueError("Try that signal again. You still have your expedition!")
        n = state["finds"][choice]
        state["finds"][choice] += 1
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
    else:
        raise ValueError("Choose an available island activity.")
    state["revision"] += 1
    atomic_write_json(path, state)
    return note
