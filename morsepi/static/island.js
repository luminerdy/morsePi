(() => {
    "use strict";
    const el = id => document.getElementById(id);
    const root = el("island"), panel = el("panel"), content = el("content");
    const [friends, relics, places, costs, roofs] = JSON.parse(root.dataset.catalog);
    const colors = ["#478de0","#dd5863","#42b396","#ffb33e"];
    const fur = ["#ffae67","#98d867","#f3cb55","#baa1ec","#69cfd6","#ff91b2",
                 "#98c281","#c98855","#abd27e","#ff7751","#879bea","#dc8ade"];
    let view = JSON.parse(root.dataset.view), busy = false, castTimer, audio, typed = "";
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
          <path d="M-16 4h4M12 4h4" stroke="#e06d60" stroke-linecap="round"/></g>`;
    };
    const pet = i => `<svg class="pet" viewBox="-32 -36 64 58">${art(i)}</svg>`;
    const state = () => view.state;
    function draw() {
        const s = state();
        el("coins").textContent = s.coins+" coins";
        el("energy").textContent = view.unlimited ? "Unlimited trips" : s.energy+" trips";
        el("roof").setAttribute("fill",colors[s.roof]);
        el("companion").innerHTML = s.buddy < 0 ? "" : art(s.buddy);
        el("sprouts").innerHTML = Array.from({length:6},(_,i) =>
            `<g transform="translate(${505+i%3*24} ${244+Math.floor(i/3)*22})">
            ${s.garden ? '<path d="M0 0Q-18-13 0-8Q17-16 0 0" fill="#90df67" stroke="#24614b"/>' : ''}
            <circle r="${s.garden===2?6:3}" fill="${s.garden===2?'#ff5262':'#ffda88'}"/></g>`).join("");
        places.forEach((name,i) => {
            const spot = el("place"+i);
            spot.textContent = name + (i>=s.open ? " +" : "");
            spot.classList.toggle("locked", i>=s.open);
        });
        el("supply").textContent = s.bonus===view.day ? "Supplies collected" : view.completed ? "Claim supplies!" : "Daily supplies";
        el("hint").textContent = !view.unlimited && !s.energy ? "Visit Daily for more trips." :
            !s.finds[0] ? "Tap Daisy Meadow to rescue Pip!" : "Tap a place to explore.";
    }
    function show(title, html) {
        clearTimeout(castTimer);
        content.innerHTML = `<h2>${title}</h2>${html}<p id="notice" role="status"></p>`;
        if (!panel.open) panel.showModal();
    }
    function close() { clearTimeout(castTimer); panel.close(); }
    function note(text) { el("notice").textContent = text; }
    function screen(name) {
        const s = state();
        if (name==="supply") {
            show("Daily supplies", s.bonus===view.day ? "All collected! Come back tomorrow." :
                "<p>Finish your Daily Mission for 100 coins and 6 more trips. Unused trips stay yours.</p>" +
                (view.completed ? button("Collect supplies","claim") : '<a href="/touch/daily">Go to Daily</a>'));
        } else if (name==="garden") {
            show("Berry garden", ["Your garden is ready for seeds.","A little sprout! Give it a drink.","The berries are ripe!"][s.garden]+
                button(["Plant a seed","Water the sprout","Pick 2 berries"][s.garden],"garden")+
                row(s.berries+" berries",button("Visit bakery","market")));
        } else if (name==="market") {
            show("Market & bakery",`<p>Your basket holds ${s.berries} berries and ${s.fish} fish.</p>`+
                button("Bake & sell a tart · 2 berries for 6 coins","bake")+
                button("Sell a fish · 4 coins","sell")+row(button("Garden","gardenPanel"),button("Fishing pier","pond")));
        } else if (name==="pond") {
            show("Silverfin pier",'<div id="dock">Cast your line</div><p>When the water turns green, tap Reel in!</p>'+row(button("Cast","cast"),button("Market","market")));
        } else if (name==="home") {
            show("My cabin", (s.buddy<0 ? "Rescue a friend in Daisy Meadow!" : pet(s.buddy)+friends[s.buddy]+" lives here.")+
                "<p>Choose a roof. Keep every color you buy.</p>"+row(...roofs.map((r,i)=>
                    button(`<span class="swatch" style="background:${colors[i]}"></span>${r}<br>${s.roof===i?"Fitted":s.roofs.includes(i)?"Use":"20 coins"}`,"roof",i)))+
                button("Choose a companion","book"));
        } else if (name==="book" || name==="relics") {
            const pets = name==="book", list = pets ? friends : relics;
            const found = i => s.finds[Math.floor(i/3)] > 2*(i%3)+(pets?0:1);
            show((pets?"Friends":"Treasures")+" · "+list.filter((_,i)=>found(i)).length+"/12",
                '<div class="album">'+list.map((item,i)=> !found(i) ? `<span>${places[Math.floor(i/3)]}<br>?</span>` :
                    pets ? button(pet(i)+item,"buddy",i) : `<div>◆<br>${item}</div>`).join("")+"</div>"+
                row(pets?"Tap a friend to move them in.":"Each trip reveals a new find.",button(pets?"Treasures":"Friends",pets?"relics":"book")));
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
                "<p>Which letter opens the lock?</p>"+
                row(button("Listen","listen",i),`<span class="signal">${marks(view.codes[target])}</span>`)+
                '<div class="row pad" data-lock="'+i+'">'+buttons.join("")+"</div>"+
                row(button("Hint","hint",i),view.unlimited ? "Unlimited trips" : "Only a correct answer uses a trip."));
            return;
        }
        const task = rescue ? "Call "+friends[3*i+n/2]+" home" : n<6 ? "Open the treasure chest" : "Find a hidden cache";
        show(places[i]+" · "+Math.min(6,n)+"/6",`<p>${task}! Send <b>${target}</b> using dots and dashes.</p>`+
            row(button("Listen","listen",i),`<span class="signal">${marks(view.codes[target])}</span>`)+
            '<div id="signal">_</div><div class="row pad">'+button("•","dot")+button("━","dash")+button("↶","erase")+"</div>"+
            row(button("Use telegraph key","physical",i),button(view.unlimited?"Send":"Send · 1 trip","explore",i,"accent")));
    }

    function listen(i) {
        audio ||= new AudioContext();
        audio.resume();
        let time = audio.currentTime + .03;
        const unit = Number(root.dataset.dot)/1000;
        for (const symbol of view.codes[view.clues[i]]) {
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
        if (name==="back") return close();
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
        if (name==="cast") {
            el("dock").textContent="Waiting for a fish…";
            const reel = content.querySelector('[data-action="cast"]');
            reel.disabled=true;
            castTimer=setTimeout(()=>{
                el("dock").classList.add("bite");
                el("dock").textContent="A bite!";
                reel.textContent="Reel in!";
                reel.dataset.action="fish"; reel.disabled=false;
            },900+Math.random()*1700);
            return;
        }
        busy = true;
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
            view = await post("/touch/island",{action:name==="check"?"explore":name,choice:i,
                answer:name==="check"?"key":typed,student:view.student,revision:state().revision,day:view.day});
            draw();
            if (name==="garden") screen("garden");
            else if (["sell","bake","fish"].includes(name)) screen("market");
            else if (["roof","buddy"].includes(name)) screen("home");
            else {
                const rescue = ["check","explore"].includes(name) && previous<6 && previous%2===0;
                show(rescue?"A new friend!":"Island news",(rescue?pet(state().buddy):"")+
                    "<p>"+view.message+"</p>"+row(button("Back to island","back"),button("Field book","book")));
                return;
            }
            note(view.message);
        } catch (err) {
            note(err.message);
            if (name==="explore") { typed=""; if (el("signal")) el("signal").textContent="_"; }
        } finally { busy=false; el("close").disabled=false; }
    }
    root.addEventListener("click",event=>{
        const b=event.target.closest("button");
        if (!b || busy) return;
        if (b.id==="close") close();
        else if (b.dataset.panel) screen(b.dataset.panel);
        else if (b.dataset.place!==undefined) explore(Number(b.dataset.place));
        else if (b.dataset.action) action(b.dataset.action,Number(b.dataset.choice));
    });
    panel.addEventListener("cancel",e=>{ if (busy) e.preventDefault(); else clearTimeout(castTimer); });
    new MutationObserver(()=>{
        if (document.body.classList.contains("touch-screensaver-active")) close();
    }).observe(document.body,{attributes:true,attributeFilter:["class"]});
    draw();
})();
