(() => {
    "use strict";
    const el = id => document.getElementById(id);
    const root = el("island"), panel = el("panel"), content = el("content");
    const catalog = JSON.parse(root.dataset.catalog);
    const [friends, relics, places, costs, roofs] = catalog;
    const quest = ()=>islandQuest(view,catalog);
    let sent=[];
    const colors = ["#478de0","#dd5863","#42b396","#ffb33e"];
    const fur = ["#ffae67","#98d867","#f3cb55","#baa1ec","#69cfd6","#ff91b2",
                 "#98c281","#c98855","#abd27e","#ff7751","#879bea","#dc8ade"];
    let view = JSON.parse(root.dataset.view), busy = false, scene, audio, typed = "";
    const marks = code => code.replaceAll(".", "•").replaceAll("-", "━");
    const button = (label, action, choice=0, cls="") =>
        `<button class="${cls}" data-action="${action}" data-choice="${choice}">${label}</button>`;
    const row = (...items) => `<div class="row">${items.join("")}</div>`;
    const art = i => {
        const ears = ["M-20-9L-21-28L-5-16M20-9L21-28L5-16",
                      "M-17-12Q-21-40-10-31L-5-13M17-12Q21-40 10-31L5-13",
                      "M-20-5Q-36-26-9-17M20-5Q36-26 9-17"][i%3];
        return `<g fill="${fur[i]}" stroke="#492f37" stroke-width="2.5" stroke-linejoin="round">
          <ellipse rx="24" ry="5" cy="16" fill="#345c4b" opacity=".25" stroke="none"/>
          <path d="${ears}"/><rect x="-21" y="-17" width="42" height="34" rx="16"/>
          <ellipse cy="8" rx="13" ry="8" fill="#fff6df" stroke="none"/>
          <path d="M-9-4v4M9-4v4M-3 5q3 5 6 0" fill="none" stroke-linecap="round" stroke-width="4"/>
          <path d="M-16 4h4M12 4h4" stroke="#e06d60" stroke-linecap="round"/>
          ${view.state.mail?.days.length>=3?'<path d="M-15 14Q0 18 15 14L4 21H-6Z" fill="#f45459"/><circle cy="17" r="4" fill="#ffd96a"/>':""}</g>`;
    };
    const pet = i => `<svg class="pet" viewBox="-32 -36 64 58">${art(i)}</svg>`;
    const gem = i => `<svg class="gem" viewBox="0 0 52 42">
        <path d="M3 14L13 3H39L49 14L26 39Z" fill="${fur[i%12]}" stroke="#683c36" stroke-width="3" stroke-linejoin="round"/>
        <path d="M4 14H48L26 38Z" fill="#562f54" opacity=".25"/>
        <path d="M26 36L17 14L26 4L35 14Z" fill="#fff9dc" opacity=".56"/>
        <path d="M10 11L15 6H21" stroke="white" stroke-width="3" fill="none"/></svg>`;
    const state = () => view.state;
    const natureDue=()=>view.nature.some((c,i)=>!c.left&&!state().stars.includes(i));
    function natureBook(){
        const stars=state().stars;
        const cards=view.nature.map((c,i)=>c.left?
            `<div class="hiddenFind">?<span>${c.next?quantity(c.left,"trip")+" left":""}</span></div>`:
            button(naturePlate(i)+(stars.includes(i)?"★ ":"")+c.name,"species",i,stars.includes(i)?"studied":"")).join("");
        show(stars.length===view.nature.length?"Island Naturalist!":"Nature journal · "+stars.length+"/"+view.nature.length+" stars",
            '<div class="natureGrid">'+cards+'</div>'+
            row(button("Friends","book"),button("Treasures","relics"),button("Next quest","story",0,"accent")));
        note(view.nature.some(c=>c.next&&c.tomorrow)?"One new page a day. Keep exploring to get a head start!":
            "Morse trips reveal new pages. Answer a question to earn a star.");
    }
    function species(i,notes=false){
        const c=view.nature[i], won=state().stars.includes(i);
        const text=notes||won?c.clue:c.fact;
        const buttons=c.options.map((option,n)=>button(option,"identify",i*3+n)).join("");
        const sound=button("Listen · "+c.name[0]+"  "+marks(c.signal).split("").join(" "),"animalSound",i);
        show((won?"★ ":"")+c.name,
            '<div class="specimen">'+naturePlate(i)+'<div><small>'+c.place+'</small><p>'+text+'</p>'+sound+'</div></div>'+
            '<p>'+(won?"★ "+c.solution:c.question)+'</p>'+
            (won?'<p class="inventory">'+c.fact+'</p>':'<div class="row answers">'+buttons+'</div>')+
            '<p class="lookup">Look up “'+c.search+'” · '+c.source+'</p>'+
            row(button("Nature journal","nature"),won?"":button(notes?"Back to fact":"Field notes","readNature",i+(notes?view.nature.length:0),"accent")));
    }
    const parcelArt = `<svg viewBox="0 0 120 106" aria-hidden="true">
        <ellipse cx="60" cy="97" rx="50" ry="7" fill="#b87d41" opacity=".3"/>
        <g stroke="#75344b" stroke-width="4" stroke-linejoin="round">
        <rect x="17" y="41" width="86" height="55" rx="7" fill="#ec536b"/>
        <rect x="10" y="28" width="100" height="23" rx="6" fill="#ff8e78"/>
        <path d="M50 28h20v68H50Z" fill="#ffdb65"/>
        <path d="M60 28C-8 28 31-24 60 28C89-24 128 28 60 28Z" fill="#ffcd54"/>
        <circle cx="60" cy="27" r="9" fill="#fff0ae"/></g>
        <path d="M27 61v19M20 36h14" stroke="#ffbd9d" stroke-width="5" stroke-linecap="round"/></svg>`;
    const prizes = [
        ["gold",1,"Golden seed","I found this under a sunflower! Plant it for four berries instead of two.","Garden","gardenPanel",
            '<path d="M30 51Q-5 30 29 18Q65 30 30 51Z" fill="#ffc73c"/><path d="M30 23L15 13L28 15L35 5L36 16L48 13Z" fill="#68ce83"/><path d="M22 30h1m9 8h1m4-10h1"/>'],
        ["star",4,"Star bait","Two silverfin followed this little star to shore. Catch both with one cast!","Pier","pond",
            '<path d="M30 4L38 21L56 23L42 36L45 54L30 45L14 54L18 36L4 23L22 21Z" fill="#ffe15c"/><path d="M24 27v3m12-3v3m-10 5q4 5 8 0" fill="none"/>'],
        ["maps",10,"Treasure map","I marked a secret spot! Solve your next island Morse clue for 10 extra coins.","Explore","trek",
            '<path d="M5 13L22 6L38 13L55 7V48L38 54L22 47L5 54Z" fill="#ffe8a9"/><path d="M13 39Q11 17 27 29T43 22" stroke-dasharray="3 5" fill="none"/><path d="M37 17l12 10m0-10L37 27" stroke="#da4339"/>']
    ];
    function presents(before) {
        const s=state(), left=view.surprises, gained=before && prizes.filter(([k])=>s[k]>before[k]);
        const card=([key,,title,,, ,icon])=>`<div class="prize"><svg viewBox="0 0 60 60" fill="none" stroke="#584035" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>${title} × ${s[key]-(before?.[key]||0)}</div>`;
        if (before) {
            const [,friend,title,line,destination,target]=gained[0];
            show(title+"!",
                '<div class="unwrapped">'+row(...gained.map(card))+'</div>'+
                row(pet(friend),'<p class="giftNote">'+line+" — "+friends[friend]+"</p>")+
                row(button(destination,target),button("Back to island","back")));
            return;
        }
        const box=left?button(parcelArt+"Tap to unwrap","unwrap",0,"parcel"):"";
        const stock=prizes.filter(([key])=>s[key]>0);
        const message=s.gift_day>=view.day?"You opened today’s gift. Any extras are saved for another day.":
            "Earn a gift with five tries in a day, then collect your mail. Open one gift each day.";
        show(left?"A surprise for you":"Island gifts",
            box+'<p>'+message+'</p>'+
            (stock.length?row(...stock.map(card)):"")+
            row(button(hasMail()?"Collect practice mail":"Mail","inbox"),button("Daily supplies","supplies")));
        if (stock.length) note("Your special items are used first, automatically.");
    }
    const hasMail = ()=>view.rewards && (view.rewards.gift.coins || view.rewards.gift.trips);
    const quantity = (n,item)=>n && n+" "+item+(n===1?"":"s");
    const parcelText = g => [quantity(g.coins,"coin"),quantity(g.trips,"trip"),quantity(g.days,"seed"),g.days&&g.days+" bait"].filter(Boolean).join(" · ");
    function mailbox() {
        const r=view.rewards, g=r.gift, paid=state().mail;
        const days=paid.days.length+g.days, letters=paid.letters+g.letters;
        const stamps=Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ",c=>
            `<i class="${g.letters.includes(c)?"fresh":letters.includes(c)?"owned":""}">${c}</i>`).join("");
        const progress=days<3?days+"/3 days for a pet scarf":days<7?days+"/7 days for a gold rod":"Pet scarf and gold rod earned!";
        const link=r.review?'<a href="/touch/practice/run?mode=warmup">Warm up</a>':'<a href="/touch/practice">Practice</a>';
        const message=g.saved?"I’m saving more prizes for another day. You won’t lose them!":
            r.review?"Welcome back! Try "+r.review+" more for 10 coins and 2 trips.":
            g.returns?"Welcome back! You kept trying and found your rhythm again.":
            hasMail()?"I saved your prizes from practice. Even the tricky tries count!":
            "Every 5 tries earn a coin. Try 5 in one day for a trip, seed and bait.";
        const detail=[g.blocks&&g.blocks*5+" tries",quantity(g.days,"practice day"),quantity(g.letters.length,"stamp"),quantity(g.returns,"comeback")].filter(Boolean);
        show("Island mail · "+letters.length+"/26 stamps",'<div class="mailbox">'+
            row(pet(0),'<p>'+message+' — Pip</p>')+
            '<div class="stamps">'+stamps+'</div>'+
            (hasMail()?'<p>'+detail.join(" · ")+'</p><strong>'+parcelText(g)+'</strong>':
                '<p>'+r.next+' more for a coin · '+Math.min(5,r.today)+'/5 tries today</p>')+
            '<p>'+progress+'</p>'+row(hasMail()?button("Open parcel","mail",0,"accent"):"",link,button("How to earn","rules"))+'</div>');
    }
    function rules() {
        show("Pip’s reward guide",'<div class="letter"><p>Every 5 tries earn 1 coin, even across days. Wrong answers count!</p></div>'+
            '<p>Try 5 in a day for a trip, seed and bait. Earn a pet scarf after 3 days and a gold rod after 7. Days can be apart.</p>'+
            '<p>Get a starter letter right 5 times or unlock the next set. Each new letter stamp earns 3 coins.</p>'+
            '<p>After 3 days away, try 10 times for 2 trips and 10 coins. Warm-ups count too!</p>'+
            row(button("Back to mail","inbox"),button("Daily supplies","supplies")));
    }
    function goal() {
        const q=quest(), label=el("goal");
        const title=(state().beacon?"Boat home!":"Quest · "+q.count+"/4 lights");
        const html=`<small>${title}</small>${q.label}`;
        if (label.innerHTML!==html) label.innerHTML=html;
        el("story").classList.toggle("lit",state().beacon);
    }
    function journal(news="") {
        const q=quest(), done=state().beacon;
        const lights=places.map((p,i)=>`<div class="${view.lights[i]?"bright":""}"><b>${view.lights[i]?"★":Math.min(6,state().finds[i])+"/6"}</b>${p}</div>`).join("");
        const next=q.to==="practice"||q.to==="daily" ? `<a href="/touch/${q.to}">${q.label}</a>` :
            button(done?"Visit the island":q.label==="Return tomorrow"?"Go fishing":q.label,done?"back":"nextQuest",0,"accent");
        show(done?"Lighthouse Keeper":"The Lost Lantern",
            '<div class="logbook">'+
            (done?'<div class="crew">'+[0,4,8,9].map(pet).join("")+'</div>':
              "<p>A storm blew out our lighthouse. Bring back four lights so the little boat can find its way home!</p>")+
            '<div class="lights">'+lights+'</div>'+
            (q.chapter?'<div class="letter"><b>'+q.chapter+'</b><p>'+q.story+'</p></div>':"")+
            '<p>'+q.detail+'</p>'+row(next,button("Field book","book"))+"</div>");
        if (news) note(news);
        else if (done) note("Keep exploring for hidden caches or care for your crew.");
    }
    function transmit() {
        typed="";
        const i=sent.length;
        show("Guide the boat home",row(...Array.from("HOME",(c,j)=>`<strong class="${j===i?"current":""}">${j<i?"✓ ":""}${c}</strong>`))+
            row(button("Listen","hearBeacon"),`<span class="signal">${"HOME"[i]}  ${marks(view.beacon_code[i])}</span>`)+
            '<div id="signal">_</div><div class="row pad">'+button("•","dot")+button("━","dash")+button("↶","erase")+"</div>"+
            button("Send "+"HOME"[i],"sendBeacon",0,"accent"));
        note("Copy the dots and dashes, then tap Send.");
    }
    function draw() {
        const s = state();
        el("coins").textContent = s.coins+" coins";
        el("energy").textContent = view.unlimited ? "Unlimited trips" : s.energy+" trips";
        el("roof").setAttribute("fill",colors[s.roof]);
        el("companion").innerHTML = s.buddy < 0 ? "" : art(s.buddy);
        el("mist").setAttribute("opacity",s.beacon?0:0.8-quest().count*0.17);
        el("littleBoat").setAttribute("transform",s.beacon?"translate(759 285)":"translate(231 40)");
        places.forEach((name,i) => {
            const spot = el("place"+i);
            spot.textContent = name + (i>=s.open ? " +" : "");
            spot.classList.toggle("locked", i>=s.open);
        });
        el("supply").textContent = s.bonus===view.day ? "Supplies collected" : view.completed ? "Claim supplies!" : "Daily supplies";
        el("mail").textContent=hasMail()?"Mail!":"Mail";
        el("mail").classList.toggle("ready",!!hasMail());
        el("gifts").innerHTML=parcelArt+(view.surprises?"New!":"Gifts");
        el("fieldBook").textContent=natureDue()?"Field book ★":"Field book";
        care(true);
    }
    function care(redraw=false) {
        const s=state(), now=Math.floor(Date.now()/1000);
        s.garden.forEach((stage,i)=>{
            if ((stage===4 || stage===6) && now>=s.due[i]) {
                s.garden[i]=stage===4?5:3;
                s.due[i]=0;
                redraw=true;
            }
        });
        if (redraw) el("sprouts").innerHTML = s.garden.map((stage,i)=>
            `<g transform="translate(${505+i*24} 251) scale(.22)">${IslandScenes.plant(stage,s.gold_beds?.[i])}</g>`).join("");
        const thirsty=s.garden.filter(n=>n===2||n===5).length, ripe=s.garden.filter(n=>n===3).length;
        const next=Math.min(...s.due.filter(t=>t>now));
        const tasks=[];
        if (ripe) tasks.push("Pick "+s.garden.reduce((n,stage,i)=>n+(stage===3?(s.gold_beds?.[i]?4:2):0),0)+" berries");
        if (thirsty) tasks.push("Water "+thirsty+(thirsty===1?" bed":" beds"));
        if (next<Infinity) tasks.push("Check in "+IslandScenes.clock(next-now));
        const hint=el("hint"), garden=el("garden"), snack=s.buddy>=0 && s.snack_at<=now && s.berries>0;
        if (redraw) {
            garden.classList.toggle("ready",!!(ripe||thirsty));
            garden.textContent=ripe?"Harvest!":thirsty?"Water!":"Garden";
        }
        const cabin=el("cabin"), title=snack?"Snack!":"Cabin";
        if (cabin.textContent!==title) cabin.textContent=title;
        const pier=el("pierCare");
        if (pier && pier.textContent!==(tasks[0]||"Garden")) pier.textContent=tasks[0]||"Garden";
        let destination="garden", text=tasks.join(" · ");
        if (!ripe && !thirsty && snack) {
            destination="home"; text="Share a berry with "+friends[s.buddy]+(text?" · "+text:"");
        } else if (!text && s.garden.includes(1)) {
            destination=s.seeds?"garden":"market"; text=s.seeds?"Sow a seed in the raked soil":"Visit the market for seeds";
        } else if (!text && !s.finds[0] && (view.unlimited || s.energy)) {
            destination="meadow"; text="Rescue Pip in Daisy Meadow";
        } else if (!text && s.berries>=2) {
            destination="market"; text="Bake a berry tart for 6 coins";
        } else if (!text) text="Start a garden · Drag the rake to a bed";
        if (hint.textContent!==text) hint.textContent=text;
        hint.dataset.panel=destination;
        goal();
        scene?.refresh?.(now);
    }
    function show(title, html) {
        scene?.close?.();
        scene = null;
        content.innerHTML = `<h2>${title}</h2>${html}<p id="notice" role="status"></p>`;
        if (!panel.open) panel.showModal();
    }
    function close() { scene?.close?.(); scene=null; panel.close(); }
    function note(text) { el("notice").textContent = text; }
    function screen(name) {
        const s = state();
        if (name==="story") return journal();
        if (name==="mail") return mailbox();
        if (name==="gifts") return presents();
        if (name==="meadow") return explore(0);
        if (name==="supply") {
            show("Daily supplies", s.bonus===view.day ? "All collected! Come back tomorrow." :
                "<p>Finish your Daily Mission for 100 coins and 6 more trips. Unused trips stay yours.</p>" +
                (view.completed ? button("Collect supplies","claim") : '<a href="/touch/daily">Go to Daily</a>'));
        } else if (name==="garden" || name==="pond") {
            const stock = name==="garden" ? s.berries+" berries" : (s.star?s.star+" star bait":s.bait+" bait")+" · "+s.fish+" fish";
            const footer = row(stock,button("Market","market"),name==="pond"?
                '<button id="pierCare" data-panel="garden">Garden</button>':s.coins+" coins");
            scene = IslandScenes[name](s,show,footer,note,action);
            care();
        } else if (name==="market") {
            show("Market & bakery · "+s.coins+" coins",`<div class="stall"></div><p class="inventory">${s.seeds} seeds · ${s.bait} bait · ${s.berries} berries · ${s.fish} fish</p>`+
                row(button("Buy seed · 2 coins","buySeeds"),button("Buy bait · 1 coin","buyBait"))+
                (!s.coins && !s.bait && !s.seeds ? button("Dig up a free worm","forage") : "")+
                button("Bake & sell a tart · 2 berries for 6 coins","bake")+
                button("Sell a fish · 4 coins","sell")+row(button("Garden","gardenPanel"),button("Fishing pier","pond")));
        } else if (name==="home") {
            show("My cabin · "+s.hearts+" ♥", (s.buddy<0 ? button("Rescue Pip in Daisy Meadow","meadow") :
                row(pet(s.buddy),friends[s.buddy],'<div id="snack"></div>'))+
                "<p>Choose a roof. Keep every color you buy.</p>"+row(...roofs.map((r,i)=>
                    button(`<span class="swatch" style="background:${colors[i]}"></span>${r}<br>${s.roof===i?"Fitted":s.roofs.includes(i)?"Use":"20 coins"}`,"roof",i)))+
                button("Choose a companion","book"));
            if (s.buddy>=0) {
                let previous;
                scene={refresh(now) {
                    const remaining=s.snack_at-now;
                    const html=remaining>0?"Next snack in "+IslandScenes.clock(remaining):
                        s.berries?button("Share 1 berry · +5 coins","snack",0,"accent"):button("Grow a berry to share","gardenPanel");
                    if (html!==previous) el("snack").innerHTML=previous=html;
                }};
                scene.refresh(Math.floor(Date.now()/1000));
            }
        } else if (name==="book" || name==="relics") {
            const pets = name==="book", list = pets ? friends : relics;
            const found = i => s.finds[Math.floor(i/3)] > 2*(i%3)+(pets?0:1);
            show((pets?"Friends":"Treasures")+" · "+list.filter((_,i)=>found(i)).length+"/12",
                '<div class="album">'+list.map((item,i)=> !found(i) ? `<span>${places[Math.floor(i/3)]}<br>?</span>` :
                    pets ? button(pet(i)+item,"buddy",i) : `<div>${gem(i)}${item}</div>`).join("")+"</div>"+
                row(button("Nature"+(natureDue()?" ★":""),"nature",0,"accent"),button(pets?"Treasures":"Friends",pets?"relics":"book")));
            note(pets?"Tap a friend to move them in.":"Explore to find more treasures.");
        }
    }
    function explore(i) {
        const s = state(), n = s.finds[i], target = view.clues[i];
        if (i>=s.open) {
            show(places[i], i!==s.open ? "Open "+places[s.open]+" first." :
                i===3 && Object.keys(view.codes).length<8 ? "Unlock 8 practice letters to reach Dragon Peak." :
                "Use your coins to build a trail."+button("Build trail · "+costs[i]+" coins","unlock",i));
            return;
        }
        if (!view.unlimited && !s.energy) { screen("supply"); return; }
        typed = "";
        const rescue = n<6 && n%2===0;
        if (n%2===1) {
            const letters = Object.keys(view.codes);
            const choices = [target, ...letters.filter(l=>l!==target).slice(0,3)];
            const offset = (i+n+target.charCodeAt(0))%choices.length;
            const buttons = choices.slice(offset).concat(choices.slice(0,offset)).map(l=>
                button(l,"decode",letters.indexOf(l),"accent"));
            show(places[i]+" · "+(n<6?"Treasure chest":"Hidden cache"),
                '<div class="quest">'+gem(i*3+Math.floor(n/2))+"Which letter opens the lock?</div>"+
                row(button("Listen","listen",i),`<span class="signal">${marks(view.codes[target])}</span>`)+
                '<div class="row pad" data-lock="'+i+'">'+buttons.join("")+"</div>"+
                row(button("Hint","hint",i),view.unlimited ? "Unlimited trips" : "Only a correct answer uses a trip."));
            if (s.maps) note("Treasure map ready · 10 extra coins for solving this clue!");
            return;
        }
        const task = rescue ? "Call "+friends[3*i+n/2]+" home" : n<6 ? "Open the treasure chest" : "Find a hidden cache";
        show(places[i]+" · "+Math.min(6,n)+"/6",`<div class="quest">${rescue?pet(3*i+n/2):gem(i)}<p>${task}! Send <b>${target}</b> using dots and dashes.</p></div>`+
            row(button("Listen","listen",i),`<span class="signal">${marks(view.codes[target])}</span>`)+
            '<div id="signal">_</div><div class="row pad">'+button("•","dot")+button("━","dash")+button("↶","erase")+"</div>"+
            row(button("Use telegraph key","physical",i),button(view.unlimited?"Send":"Send · 1 trip","explore",i,"accent")));
        if (s.maps) note("Treasure map ready · 10 extra coins for solving this clue!");
    }

    function listen(i, code=view.codes[view.clues[i]]) {
        audio ||= new AudioContext();
        audio.resume();
        let time = audio.currentTime + .03;
        const unit = Number(root.dataset.dot)/1000;
        for (const symbol of code) {
            const tone = audio.createOscillator(), gain = audio.createGain();
            tone.frequency.value = Number(root.dataset.tone);
            const end = time + unit*(symbol==="."?1:3);
            gain.gain.setValueAtTime(0,time);
            gain.gain.linearRampToValueAtTime(.12,time+.005);
            gain.gain.setValueAtTime(.12,end-.005);
            gain.gain.linearRampToValueAtTime(0,end);
            tone.connect(gain).connect(audio.destination);
            tone.start(time); tone.stop(end);
            time = end + unit;
        }
    }
    async function post(url, payload) {
        const response = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",
            "X-CSRF-Token":document.querySelector('meta[name="csrf-token"]').content},
            body:JSON.stringify(payload),signal:AbortSignal.timeout(12000)});
        const data = await response.json();
        if (response.status===409) { location.reload(); return; }
        if (!response.ok) throw Error(data.message || "Please reopen your island.");
        return data;
    }
    async function action(name,i) {
        if (busy) return;
        if (name==="nature") return natureBook();
        if (name==="species") return species(i);
        if (name==="readNature") return species(i%view.nature.length,i<view.nature.length);
        if (name==="animalSound") return listen(0,view.nature[i].signal);
        let selection;
        if (name==="identify") {
            selection=i%3;
            i=Math.floor(i/3);
            name="nature";
        }
        if (name==="story") return journal();
        if (name==="rules") return rules();
        if (name==="inbox") return mailbox();
        if (name==="presents") return presents();
        if (name==="trek") return explore(0);
        if (name==="supplies") return screen("supply");
        if (name==="nextQuest") {
            const q=quest();
            if (q.to==="place") return explore(q.place);
            if (q.to==="signal") { sent=[]; return transmit(); }
            return screen(q.to);
        }
        if (name==="hearBeacon") return listen(0,view.beacon_code[sent.length]);
        if (name==="sendBeacon") {
            if (typed!==view.beacon_code[sent.length]) {
                typed="";
                el("signal").textContent="_";
                return note("Try this letter again. Tap Listen for the rhythm.");
            }
            if (sent.length<3) { sent.push(typed); return transmit(); }
            name="beacon";
        }
        if (name==="back") return close();
        if (name==="meadow") return explore(0);
        if (name==="gardenPanel") return screen("garden");
        if (["market","pond","book","relics"].includes(name)) return screen(name);
        if (name==="listen") return listen(i);
        if (name==="hint") return note("The lock wants "+view.clues[i]+". Tap its letter.");
        if (name==="decode") {
            typed = Object.values(view.codes)[i];
            i = Number(content.querySelector("[data-lock]").dataset.lock);
            name = "explore";
        }
        if (["dot","dash","erase"].includes(name)) {
            typed = name==="erase" ? typed.slice(0,-1) : (typed+(name==="dot"?".":"-")).slice(0,5);
            el("signal").textContent = marks(typed)||"_";
            return;
        }
        busy = true;
        content.inert=true;
        el("close").disabled=true;
        try {
            if (name==="physical") {
                await post("/clear-key",{});
                const target = view.clues[i];
                show("Send "+target,"Tap the brass key, then choose Check."+
                    `<div class="signal">${marks(view.codes[target])}</div>`+
                    row(button("Listen","listen",i),button("Clear","physical",i),button(view.unlimited?"Check":"Check · 1 trip","check",i,"accent")));
                return;
            }
            const previous = state().finds[i];
            const before=view.lights;
            const rewards=view.rewards;
            const oldState=state();
            const oldPages=view.nature;
            view = await post("/touch/island",{action:name==="check"?"explore":name,choice:i,
                answer:selection??(name==="check"?"key":name==="beacon"?[...sent,typed].join(" "):typed),student:view.student,revision:state().revision,day:view.day});
            view.rewards ??= rewards;
            draw();
            if (name==="nature") {
                species(i);
                return note(view.message);
            }
            const page=view.nature.findIndex((c,j)=>!c.left&&oldPages[j].left);
            const discovery=page<0?"":button("New discovery · "+view.nature[page].name,"species",page,"accent");
            if (name==="unwrap") return presents(oldState);
            if (name==="claim") {
                show("Daily delivery",'<p>'+view.message+'</p>'+(view.surprises?
                    button(parcelArt+"Tap to unwrap","unwrap",0,"parcel"):"<p>Your next gift is saved for tomorrow.</p>"+button("Back to island","back")));
                return;
            }
            if (name==="mail") {
                const days=state().mail.days.length, old=days-rewards.gift.days;
                show("Special delivery!",pet(0)+'<strong>'+parcelText(rewards.gift)+'</strong>'+
                    (old<3 && days>=3?"<p>Your friends have a new red scarf!</p>":"")+
                    (old<7 && days>=7?"<p>A gold fishing rod is waiting at the pier!</p>":"")+
                    row(button("Back to island","back"),view.surprises?button("Today’s gift","presents",0,"accent"):"",button("My stamps","inbox")));
                return note(view.message);
            }
            if (name==="beacon") return journal(view.message);
            const lit=view.lights.findIndex((value,index)=>value&&!before[index]);
            if (lit>=0) {
                show("A light shines!",'<div class="star">★</div><p>'+view.message+'</p><p>'+places[lit]+' shines through the fog. '+quest().count+' of 4 lights are on!</p>'+
                    discovery+row(button("Next chapter","story",0,"accent"),button("Back to island","back")));
                return;
            }
            if (["rake","plant","water","pick"].includes(name)) screen("garden");
            else if (name==="fish") screen("pond");
            else if (["sell","bake","buySeeds","buyBait","forage"].includes(name)) screen("market");
            else if (["roof","buddy","snack"].includes(name)) screen("home");
            else {
                const rescue = ["check","explore"].includes(name) && previous<6 && previous%2===0;
                show(rescue?"A new friend!":"Island news",(rescue?pet(state().buddy):"")+
                    "<p>"+view.message+"</p>"+discovery+row(button("Back to island","back"),button("Quest · "+quest().label,"story",0,"accent")));
                return;
            }
            note(view.message);
        } catch (err) {
            if (name==="fish") screen("pond");
            note(err.message);
            if (name==="explore") { typed=""; if (el("signal")) el("signal").textContent="_"; }
        } finally { busy=false; content.inert=false; el("close").disabled=false; }
    }
    root.addEventListener("click",event=>{
        const b=event.target.closest("button");
        if (!b || busy) return;
        if (b.id==="close") close();
        else if (b.dataset.panel) screen(b.dataset.panel);
        else if (b.dataset.place!==undefined) explore(Number(b.dataset.place));
        else if (b.dataset.action) action(b.dataset.action,Number(b.dataset.choice));
    });
    panel.addEventListener("cancel",e=>{ if (busy) e.preventDefault(); else {scene?.close?.(); scene=null;} });
    new MutationObserver(()=>{
        if (document.body.classList.contains("touch-screensaver-active")) close();
    }).observe(document.body,{attributes:true,attributeFilter:["class"]});
    draw();
    const intro="lost-lantern-intro-"+view.student;
    try {
        if (!localStorage.getItem(intro)) { journal(); localStorage.setItem(intro,"seen"); }
    } catch { /* The story is also available from the map in private browsing. */ }
    setInterval(()=>care(),1000);
})();
