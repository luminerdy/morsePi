# Pappy’s Telegraph Adventures

Choose your name, then tap **Island** on Daily or Menu. Start at **Daisy Meadow**.
Each student starts with three trips. A correct answer spends one trip and earns
10 coins. Mistakes are free. Use the physical telegraph key for every signal.
Pappy has unlimited trips on the test station. Normal clues and trail unlocks
still apply, and exploring leaves the saved trip balance intact.

## Mail from Pip

Tap **Mail** by the cabin and **Open parcel**. Each local profile gets credit
for saved practice from before the game arrived. Daily supplies are separate.

| What you do | What you earn |
|---|---|
| Make five attempts, even across days | One coin |
| Make at least five attempts on a local calendar day | One trip, one seed and one bait |
| Reach three such days, even with breaks | A red scarf for your friends |
| Reach seven such days | A gold fishing rod |
| Earn an alphabet stamp | Three coins per letter |
| Make ten attempts after a gap of three or more calendar days | Two extra trips and ten coins |

Wrong answers count toward effort. Warm-ups, words, bonus practice and message
events marked as effort count too. Return practice can span days. Another
three-day gap starts a fresh review. Island play itself does not count.
Get a starter letter right five times across scored modes for its stamp.
Once you advance beyond the starter set, all active alphabet letters count.

The mailbox uses saved practice totals as a fallback for older profiles.
Only dated records can earn practice days or comeback bonuses. Each parcel is
credited once, even if you spend the coins or revisit the island.
Mail arrives gradually. Each local day can deliver one stamp, one practice
day, one comeback and up to 20 coins from five-attempt groups. Extra credit
stays in your practice history for later days.

## Surprise gifts

Collect practice mail for one surprise per day with five or more tries,
one per three alphabet stamps and one per comeback. Previously collected
mail counts too. Each Daily supply drop also includes a present. Saves from
before this update only remember the most recent Daily supply drop.

Tap the wrapped present at the bottom left of the map. Unwrap at most one
per local day. Every set of three contains one of each in a shuffled
order. Each prize works automatically.

- **Golden seed** grows four berries. Look for a star on that garden bed.
- **Star bait** catches two silverfin. A missed cast keeps the bait.
- **Treasure map** adds ten coins to the next successful Morse expedition.

Seed and bait totals include the special supplies. Unopened presents and unused
items stay on this student's island.

## Nature journal

Tap **Field book → Nature**. New pages unlock on successful Morse trips
starting at totals of 3, 7, 12, 18, 25, 33, 42 and 52. At most one can appear
per local day. Extra trips still count. If you pass the next goal today,
take one successful trip another day to discover the next page. Previously
unlocked pages and stars stay in your journal.
Study the illustration, then investigate the question.
Look up the suggested phrase with a grown-up, or tap **Field notes** for a
clue right on the Pi. No internet or trips are needed to answer.
Each solved page earns one star and five coins once. Collect all eight to
become an Island Naturalist.

### Family reading list

| Discovery | Where to investigate |
|---|---|
| Aye-aye | [Duke Lemur Center](https://lemur.duke.edu/islandofevolution/) |
| Living stones | [University of Wisconsin Extension](https://hort.extension.wisc.edu/articles/living-stones-lithops/) |
| Leafy seadragon | [Australian Museum](https://australian.museum/learn/animals/fishes/leafy-seadragon-phycodurus-eques/) |
| Sensitive plant | [Kew Science](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A313242-2/general-information) |
| Axolotl | [San Diego Zoo](https://animals.sandiegozoo.org/animals/axolotl) |
| Titan arum | [United States Botanic Garden](https://www.usbg.gov/2021-corpse-flower) |
| Okapi | [San Diego Zoo](https://animals.sandiegozoo.org/animals/okapi) |
| Welwitschia | [Royal Botanic Gardens, Kew](https://www.kew.org/plants/welwitschia-mirabilis) |

## Island activities

- **Rescue a friend or open a chest.** Wait for the large letter, send it on
  the telegraph key and tap Check. Clear starts the same letter over. A miss
  clears the input for a free retry. There are no answer hints.
  Letters must be active and have five correct sends across Send, Echo and
  Learn. If none qualify, start in Send practice. Island answers do not count
  as Daily Mission attempts or affect mastery.
- **Collect supplies.** After finishing Daily, visit Island and tap Claim supplies
  for 100 coins and six trips once that day. Claimed trips carry over.
- **The Lost Lantern.** Tap the lighthouse for a story clue and a shortcut.
  Each region lights up after three rescues and three treasures. Share a berry
  at the cabin for the meadow light and catch a fish for the cove light.
  Each light clears a little fog. Send HOME (or a shorter signal using only
  known letters) one letter at a time on the telegraph key to return
  the boat to the pier and earn 50 coins once. Existing finds, hearts and fish
  on hand count. Earlier saves have no record of already sold fish.
- **Garden.** Drag the rake to one of three beds, then drag seeds and the
  watering can to it. Flowers open after one minute. Water them again and
  return two minutes later. Drag ripe berries into the basket for two berries.
  Each bed grows independently while you're away. Flowers and ripe fruit
  wait as long as you need. Tap the reminder on the map or pier to return.
- **Snack time.** Share a berry with your cabin friend to earn a heart and
  five coins. The next snack is available ten minutes later, even if you
  switch companions. Skipping a snack costs nothing.
- **Pier.** Drag the red float into the dashed water. Ignore the quick dips.
  When the float stays down, drag it back to the wooden pier. Only landing
  a fish uses bait.
- **Market.** Start with three seeds and four bait. Buy a seed for two coins
  or bait for one. Sell a fish for four coins or a berry tart for six. If you
  run out of coins, seeds and bait, dig up a free worm at the market.
  These activities are always open, even with no trips left.
- **Build trails.** Unlock Pearl Cove, Fern Woods and Dragon Peak in order
  for 30, 60 and 100 coins. Dragon Peak also needs eight known letters.
  Each area has three friends and three treasures. Later trips earn 25 coins.
- **Settle in.** Pick a companion in Field book. Buy roof colors at the cabin
  for 20 coins each. You can change back to any owned color for free.

The island is saved automatically in each local profile's island.json, included
in station backups and cleared with a student reset. Use a permanent profile
to keep it. Family sharing is not enabled for island items.

### Family Progress

Open the admin Family Progress page at `/admin/family` and choose Refresh
Family Progress to read the latest uploaded station reports. Open the
30-day section on a child's card for letter counts and completed activities.
The report date is the station's local date when the snapshot was made.
The latest seven days include that date. The prior week is the seven days
immediately before that window. Missing days carry no grade.

The first checked signal for each letter each day measures unaided recall.
All checked signals, including retries, count toward the second measure.
Clearing a prompt, opening a page and checking an empty key do not count.
An active day has at least one counted signal or completed tracked activity.
These observations do not change practice scores, rewards or difficulty.

Each profile keeps up to 90 active days of daily counters in
`island_stats.json` alongside the island save. Station backups include that
file. Regular progress snapshots include aggregate 7-day, previous-week and
30-day results without raw signals or key timings. If a child has played on
multiple stations, the report identifies the station with the most recent
island play, independently of the most recent lesson. It does not merge saves.
