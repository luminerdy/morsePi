// Derive each next step from the player's real island, including older saves.
function islandQuest(view, catalog) {
    const [friends,relics,places,costs]=catalog;
    const s=view.state, i=view.lights.indexOf(false);
    const count=view.lights.filter(Boolean).length;
    const chapter=["A voice in the grass","The silver trail","The forest mirror","A spark in the snow"][i];
    const story=[
        "Pip hears tiny taps under the daisies. Three friends and three treasures can wake the meadow light.",
        "A silverfin flashes under the waves. Follow it to the cove crew and the treasures that power the sea light.",
        "Fern spotted a mirror in the trees. Help the woodland friends find three treasures to aim its light.",
        "The last light sleeps inside a dragon egg. Find the mountain crew and their treasures to hatch it."
    ][i];
    const step=(label,detail,to,place=i)=>({label,detail,to,place,chapter,story,count});
    if (s.beacon) return step("Lighthouse Keeper","The boat is safe in the harbor. All twelve friends are home!","end");
    if (!view.known) return step("Practice sending","Key a letter correctly five times in practice to use it on your island. Your trips are saved.","practice");
    if (i<0) return step("Send "+view.beaconPrompt[0],"Send the lighthouse signal on the telegraph key, one letter at a time.","signal");
    const n=s.finds[i];
    if (i>=s.open) {
        if (i===3 && view.known<8)
            return step("Practice letters","Practice sending 8 letters to reach Dragon Peak. You know "+view.known+".","practice");
        if (s.coins<costs[i]) {
            const need="Earn "+(costs[i]-s.coins)+" more coins for the trail to "+places[i]+". ";
            if (s.fish || s.berries>=2) return step("Sell at the market",need+(s.fish?"Sell a fish for 4 coins.":"Bake a tart for 6 coins."),"market");
            if (view.unlimited || s.energy) return step("Find a coin cache",need+"Solve a Morse clue in Daisy Meadow for 25 coins.","place",0);
            if (s.bait) return step("Fish for trail money",need+"Catch a fish and sell it at the market.","pond");
            return step("Grow trail money",need+"Grow berries and sell a tart at the market.",s.seeds||s.garden.some(x=>x>=2)?"garden":"market");
        }
        return step("Open "+places[i],"Spend "+costs[i]+" coins to build a trail to "+places[i]+".","place");
    }
    if (i===0 && n>=2 && !s.hearts) {
        if (s.berries) return step("Share a berry","Your crew needs a snack. Share one berry with "+friends[s.buddy]+" in the cabin.","home");
        if (s.garden.includes(3)) return step("Pick berries","Drag ripe berries into the basket. Save one for your cabin friend!","garden");
        if (s.garden.some(x=>x===2||x===5)) return step("Water the garden","Drag the watering can to a thirsty bed. Your friend is waiting for a berry.","garden");
        if (s.garden.some(x=>x===4||x===6)) return step("Check the garden","Watch the timer. Water open flowers and pick red berries for your friend.","garden");
        if (!s.seeds) {
            if (s.coins<2 && !s.fish && s.bait) return step("Fish for a seed","Catch a fish and sell it to buy a seed for your friend’s snack.","pond");
            if (s.coins<2 && !s.fish) return step("Get bait","Buy bait or dig a free worm. Catch and sell a fish for seed money.","market");
            return step("Get a seed","Buy a seed for 2 coins. Sell a fish if you need coins.","market");
        }
        return step("Grow a snack","Rake a bed, sow a seed and water it. Your friend needs a berry to keep searching!","garden");
    }
    if (i===1 && !s.caught) {
        if (!s.bait && !s.coins && s.seeds && s.berries<2) return step("Grow bait money","Harvest two berries, then sell a tart to buy bait.","garden");
        if (!s.bait) return step("Get bait","Buy bait at the market. If your pockets are empty, dig up a free worm.","market");
        return step("Catch a silverfin","Cast from the pier. Wait for a long tug, then drag the float back. Its scales reveal the way!","pond");
    }
    if (!view.unlimited && !s.energy) {
        if (view.rewards?.gift.trips) return step("Open island mail","Your practice earned more trips. Collect them at the mailbox!","mail");
        if (view.rewards?.review) return step("Welcome back","Try "+view.rewards.review+" more signals for two bonus trips. Mistakes count too.","mail");
        if (view.rewards?.today<5) return step("Earn a trip","Try five signals today to earn an extra trip.","mail");
        if (s.bonus===view.day) return step("Return tomorrow","Today's trips are done. Come back after tomorrow’s Daily. Your garden and pier are still open.","pond");
        return view.completed ? step("Claim supplies","Collect six trips to continue your search.","supply"):
            step("Finish Daily","Finish your Daily Mission and claim supplies for six more trips.","daily");
    }
    const item=3*i+Math.floor(n/2);
    return n%2 ? step("Find "+relics[item],"Use the telegraph key in "+places[i]+" to open the chest and recover the "+relics[item]+".","place"):
        step("Rescue "+friends[item],"Send the missing letter in "+places[i]+" to call "+friends[item]+" home.","place");
}
