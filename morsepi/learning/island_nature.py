"""The field book is local. Research links are in docs/TELEGRAPH_ADVENTURES.md."""
from morsepi.morse.codec import MORSE_CODE


OLD_TRIPS = (1, 2, 4, 6, 9, 12, 16, 20)
CARDS = (
    dict(trips=3, name="Aye-aye", place="Madagascar", source="Duke Lemur Center",
         fact="This lemur taps on wood and listens with its huge ears. A hollow sound can give away an insect tunnel.",
         question="What does an aye-aye use to tap the wood?",
         options=["Its tail", "A long finger", "Its nose"], answer=1,
         clue="Its middle finger works like a drumstick. It can also reach inside a hole and fish out a grub.",
         search="how aye-ayes find food"),
    dict(trips=7, name="Living stones", place="Southern Africa", source="University of Wisconsin Extension",
         fact="Lithops are plants disguised as pebbles. Almost the whole plant hides underground.",
         question="What gets through the tiny windows in the leaf tips?",
         options=["Beetles", "Sand", "Sunlight"], answer=2,
         clue="The tops work like skylights. Light reaches the buried parts of the leaves so they can make food.",
         search="Lithops leaf windows"),
    dict(trips=12, name="Leafy seadragon", place="Australia", source="Australian Museum",
         fact="Those drifting leaves belong to a fish! Its leafy disguise helps it blend into a kelp forest.",
         question="Where does the father carry the eggs?",
         options=["Under his tail", "In his mouth", "On his nose"], answer=0,
         clue="Look behind his body. The eggs stick to the underside of his long tail.",
         search="male leafy seadragon eggs"),
    dict(trips=18, name="Sensitive plant", place="Mimosa pudica", source="Royal Botanic Gardens, Kew",
         fact="A touch can make the little leaflets of this plant fold together. Even moving air can set them off.",
         question="What moves inside the plant to fold its leaves?",
         options=["Pollen", "Water", "Seeds"], answer=1,
         clue="Water moves out of special cells. They lose pressure like tiny balloons, letting the leaves fold.",
         search="Mimosa pudica leaf movement"),
    dict(trips=25, name="Axolotl", place="Mexico", source="San Diego Zoo",
         fact="This salamander can grow back a whole lost leg, bones and all. Even as an adult it lives in water.",
         question="What are the feathery branches on its head?",
         options=["Whiskers", "Antennas", "Gills"], answer=2,
         clue="Those branches take oxygen from the water. Most adult salamanders lose their outer gills. This one keeps them.",
         search="axolotl feathery head"),
    dict(trips=33, name="Titan arum", place="Corpse flower", source="United States Botanic Garden",
         fact="This giant bloom smells like rotting meat! It even heats up to help the smell spread.",
         question="Which visitors does that stink attract?",
         options=["Flies & beetles", "Hummingbirds", "Bats"], answer=0,
         clue="Flies and beetles that normally visit dead animals can carry pollen between these plants.",
         search="corpse flower pollinators"),
    dict(trips=42, name="Okapi", place="Congo rainforest", source="San Diego Zoo",
         fact="An okapi has striped legs and a long, dark tongue that can grab leaves from branches.",
         question="Which animal is its closest living relative?",
         options=["Zebra", "Tapir", "Giraffe"], answer=2,
         clue="The stripes are a trick! Look at its face and its leaf-grabbing tongue. Both are like a giraffe’s.",
         search="okapi closest relative"),
    dict(trips=52, name="Welwitschia", place="Namib Desert", source="Royal Botanic Gardens, Kew",
         fact="This desert plant can live for centuries. Its long leaves split into strips that twist like ribbons.",
         question="How many main leaves make that whole tangle?",
         options=["Twenty", "Two", "Two hundred"], answer=1,
         clue="Trace all those ribbons back to the stem. They come from just one pair of leaves!",
         search="Welwitschia mirabilis leaves"),
)


def discover(state, day):
    index = state["pages"]
    if (index < len(CARDS) and state["discovery_day"] < day
            and sum(state["finds"]) >= CARDS[index]["trips"]):
        state["pages"] += 1
        state["discovery_day"] = day


def journal(state, day):
    pages = []
    for i, card in enumerate(CARDS):
        if i >= state["pages"]:
            # Only the next goal is visible. Extra trips still count toward it.
            pages.append(dict(left=max(1, card["trips"]-sum(state["finds"])),
                              next=i == state["pages"], tomorrow=state["discovery_day"] >= day))
        else:
            pages.append(dict({k:v for k,v in card.items() if k != "answer"},
                              solution=card["options"][card["answer"]] if i in state["stars"] else "",
                              signal=MORSE_CODE[card["name"][0]], left=0))
    return pages


def identify(state, index, answer):
    if index not in range(state["pages"]):
        raise ValueError("Take more Morse trips to discover this one.")
    if index in state["stars"]:
        raise ValueError("This page already has a star.")
    card = CARDS[index]
    if type(answer) is not int or answer != card["answer"]:
        raise ValueError("Try again or read the field notes. No trip spent!")
    state["stars"].append(index)
    state["coins"] += 5
    return "Field star earned! You found 5 coins."
