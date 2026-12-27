// Pointer coordinates use the same 600 × 250 space as the artwork.
const IslandScenes = (() => {
    const sky = `<rect width="600" height="90" fill="#a7e7f3"/>
        <circle cx="510" cy="40" r="30" fill="#ffe78a"/>
        <path d="M0 65Q60 0 150 50T340 45T500 54T620 30V115H0Z" fill="#69b88c"/>
        <path d="M0 48Q105 92 175 58T390 60T600 44V100H0Z" fill="#358875"/>
        <path fill="white" d="M82 34q-6-17 13-15q14-26 33 0q26-1 21 15Z"/>`;
    const frame = body => `<svg id="scene" viewBox="0 0 600 250" aria-label="Interactive island activity">${sky}${body}</svg>`;
    const label = (x,y,text) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#fffbe8" stroke="#21443c" stroke-width="5" paint-order="stroke">${text}</text>`;
    function drag(svg, start, move, end) {
        let active = null;
        function point(e) {
            const r = svg.getBoundingClientRect();
            return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*250/r.height];
        }
        svg.onpointerdown = e => {
            if (active!==null || !start(...point(e))) return;
            active=e.pointerId;
            svg.setPointerCapture(active);
            move(...point(e));
        };
        svg.onpointermove = e => { if (active===e.pointerId) move(...point(e)); };
        svg.onpointerup = e => {
            if (active!==e.pointerId) return;
            active=null;
            end(...point(e));
        };
        svg.onlostpointercapture = svg.onpointercancel = e => {
            if (active===e.pointerId) { active=null; end(-1,-1); }
        };
    }
    const icons = [
        '<path d="M13-23L-7 8M-22 1L8 16M-22 1l-5 10m15-5-5 10m15-5-5 10m15-5-5 10" stroke="#683b22" stroke-width="6" stroke-linecap="round"/>',
        '<rect x="-19" y="-22" width="38" height="44" rx="4" fill="#ffc454" stroke="#8d441e" stroke-width="3"/><path d="M-18-12H18" stroke="#a05225" stroke-width="4"/><path d="M0 13Q-20-3 0-4Q20-3 0 13" fill="#df4561"/><path d="M0-2l-8-8h16Z" fill="#287442"/>',
        '<g stroke="#165489" stroke-width="4" fill="#69cde5"><circle cx="12" cy="-1" r="14"/><path d="M-14-10h31v28h-31v-8l-21-19 4-6 17 12Z"/></g><path d="M-35 1q-10 15 0 15t0-15" fill="#148dd2"/>',
        '<path d="M-15 2q15-42 30 0" stroke="#743d22" stroke-width="5" fill="none"/><path d="M-26-4H26L19 21H-19Z" fill="#eda74b" stroke="#753b1d" stroke-width="4"/><path d="M-21 6H21M-10 0v19M9 0v19" stroke="#a46029" stroke-width="3"/>'
    ];
    const berries = '<g fill="#f44865" stroke="#91264a" stroke-width="2"><circle cx="-12" r="10"/><circle cx="12" cy="-5" r="11"/><circle cy="10" r="10"/></g>';
    const bedAt = (x,y) => y>=45 && y<=158 && x>=12 && x<588 ? Math.floor((x-12)/192) : -1;
    function garden(s, show, footer, note, submit) {
        const names = ["Rake","Seed","Water","Pick"];
        const beds = s.garden.map((stage,i)=>`<g transform="translate(${108+i*192} 97)">
            <rect x="-88" y="-45" width="176" height="101" rx="19" fill="${stage?'#965238':'#b77f50'}" stroke="#714629" stroke-width="5"/>
            ${[-25,-4,17].map(y=>stage ? `<path d="M-69 ${y}h138" stroke="#693721" stroke-width="8" stroke-linecap="round"/>` :
                `<path d="M-60 ${y}l-7-12 15 6 7-9 5 15m60 1-4-14 9 7 11-7-3 14" fill="#83bf49"/>`).join("")}
            ${stage>=2?'<path d="M0 22V-22M0 6Q-54 9-43-24Q-13-27 0 6Q13-40 47-26Q49 6 0 6" fill="#7ed441" stroke="#255a37" stroke-width="5"/>':''}
            ${stage===3?berries:""}${label(0,45,names[stage])}</g>`).join("");
        const tools = ["Rake","Seeds × "+s.seeds,"Water","Basket"].map((name,i)=>`<g transform="translate(${75+150*i} 195)">
            <rect x="-69" y="-30" width="138" height="81" rx="14" fill="#ffedbb" stroke="#945727" stroke-width="3"/>
            ${icons[i]}${label(0,43,name)}</g>`).join("");
        show("Berry garden",frame(`<rect y="54" width="600" height="196" fill="#9dd361"/>${beds}${tools}<g id="toolGhost"></g>`)+footer);
        note("Drag the rake, seeds or water to a bed. Pick into the basket.");
        const svg=document.getElementById("scene"), ghost=svg.querySelector("#toolGhost");
        let source, tool;
        drag(svg,(x,y)=>{
            source=bedAt(x,y);
            tool=y>=162 ? Math.floor(x/150) : -1;
            if (source>=0 && s.garden[source]===3) ghost.innerHTML=berries;
            else if (tool>=0 && tool<3) ghost.innerHTML=icons[tool];
            else { note("Start on a tool or on ripe berries."); return false; }
            return true;
        },(x,y)=>ghost.setAttribute("transform",`translate(${x} ${y-20})`),(x,y)=>{
            ghost.innerHTML="";
            if (source>=0) {
                if (x>=450 && x<=600 && y>=160 && y<=250) submit("pick",source);
                else note("Drop the berries in the basket at the bottom right.");
                return;
            }
            const bed=bedAt(x,y);
            if (bed<0) return note("Drop your tool on a garden bed.");
            if (s.garden[bed]!==tool) return note(["Rake this bed first.","Drag a seed here.","Water this sprout.","Drag the berries into the basket."][s.garden[bed]]);
            submit(["rake","plant","water"][tool],bed);
        });
    }
    function pond(s, show, footer, note, submit) {
        show("Silverfin pier", frame(`
            <rect y="69" width="600" height="181" fill="#36a5bd"/>
            <path d="M0 88Q100 68 230 89T600 85V250H0Z" fill="#2187a4"/>
            ${Array.from({length:18},(_,i)=>`<path d="M${i*137%570} ${80+(i*61)%160}q8 4 16 0t16 0" fill="none" stroke="#86d7dc" stroke-width="3"/>`).join("")}
            <g fill="#175d78" opacity=".7" class="shoal">
            ${[0,1,2].map(i=>`<path transform="translate(${240+i*110} ${110+i%2*85})" d="M-27 0Q-8-17 14-4L28-10V10L14 4Q-8 17-27 0"/>`).join("")}</g>
            <g stroke="#653a24" stroke-width="4">
            <path d="M0 169H148V250H0" fill="#d99856"/><path d="M0 195H148M0 222H148"/>
            <path d="M39 198Q78 58 162 82" fill="none" stroke-width="7"/>
            <path d="M39 198L53 162" stroke="#ffbf57" stroke-width="13"/></g>
            <rect x="214" y="92" width="355" height="127" rx="44" stroke="#bbf6eb" stroke-width="3" stroke-dasharray="9 8" fill="#70dcce" fill-opacity=".18"/>
            ${label(75,242,"Pier")}
            <line id="line" x1="162" y1="82" x2="101" y2="190" stroke="white" stroke-width="2"/>
            <g id="float" transform="translate(101 190)">
            <ellipse rx="35" ry="14" fill="none" stroke="#fff9bc" stroke-width="3"/>
            <g id="bob"><path d="M0-30V23" stroke="#632d20" stroke-width="5"/><circle r="18" fill="#fff9df" stroke="#6a3823" stroke-width="3"/><path d="M-17 0a17 17 0 0 1 34 0Z" fill="#fb513b"/></g></g>
            <g id="catch"></g>`)+footer);
        const svg=document.getElementById("scene"), bob=svg.querySelector("#bob");
        const float=svg.querySelector("#float"), line=svg.querySelector("#line");
        let timer, phase, fx, fy, pulling=false;
        const later=(fn,ms)=>{timer=setTimeout(fn,ms);};
        function place(x,y) {
            fx=x; fy=y;
            float.setAttribute("transform",`translate(${x} ${y})`);
            line.setAttribute("x2",x); line.setAttribute("y2",y);
        }
        function reset(msg) {
            clearTimeout(timer);
            phase="ready"; bob.setAttribute("class",""); place(101,190);
            note(!s.bait ? "Out of bait. Visit the market." : msg);
        }
        function tug() {
            phase="long"; bob.setAttribute("class","tug");
            note("Long tug! Drag the float back to the pier!");
            later(()=>reset("It slipped away. Cast again. You kept your bait!"),4500);
        }
        function nibble(left) {
            phase="short"; bob.setAttribute("class","dip");
            note("Short nibble… wait for a long pull.");
            later(()=>{
                bob.setAttribute("class",""); phase="wait";
                later(()=>left>1?nibble(left-1):tug(),650+Math.random()*850);
            },320);
        }
        reset("Drag the red float from the pier into the dashed water.");
        drag(svg,(x,y)=>{
            if (!s.bait || phase==="caught") return false;
            if (Math.hypot(x-fx,y-fy)>58) {note("Start your drag on the red float."); return false;}
            pulling=phase==="long";
            if (!pulling && phase!=="ready") {
                reset("Too soon! Wait for a long tug. Cast again.");
                return false;
            }
            clearTimeout(timer); bob.setAttribute("class","");
            return true;
        },place,(x,y)=>{
            if (pulling) {
                if (x<0 || x>165 || y<145 || y>250) return reset("Aim for the wooden pier. Cast again!");
                phase="caught";
                svg.querySelector("#catch").innerHTML='<g transform="translate(100 183)"><path d="M-45 0Q-16-42 21-9L49-24V24L21 9Q-16 42-45 0" fill="#ffe38b" stroke="#673921" stroke-width="4"/><circle cx="-21" cy="-4" r="5"/></g>';
                note("You hooked a silverfin!");
                submit("fish",0);
            } else if (x>=214 && x<=569 && y>=92 && y<=219) {
                phase="wait"; note("Watch the float. Ignore the quick dips.");
                later(()=>nibble(1+Math.floor(Math.random()*3)),850+Math.random()*850);
            } else reset("Cast inside the dashed water.");
        });
        return ()=>clearTimeout(timer);
    }
    return {garden,pond};
})();
