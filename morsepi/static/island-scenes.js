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
    const clock = seconds => Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
    const drop = '<path d="M0-16Q-22 10 0 12Q22 10 0-16Z" fill="#48bfff" stroke="white" stroke-width="3"/><path d="M-5 1v3" stroke="white" stroke-width="3" stroke-linecap="round"/>';
    const flower = '<g fill="#fff7ce" stroke="#b64c60" stroke-width="1.5"><path d="M0-8C12-23 20-3 10 0C24 11 3 20 0 9C-8 22-22 6-10 0C-20-10-5-20 0-8Z"/><circle r="5" fill="#ffb327"/></g>';
    const goldenBerries=berries.replace("#f44865","#ffd335").replace("#91264a","#8b531e");
    function plant(stage, gold=false) {
        if (stage<2) return "";
        const crown = stage===3?(gold?goldenBerries:berries):stage===5?flower:stage===6?
            '<g fill="#ffc383" stroke="#983d38" stroke-width="2"><circle cx="-8" r="9"/><circle cx="9" cy="4" r="9"/></g>':"";
        return `<ellipse cy="18" rx="50" ry="7" fill="#502b24" opacity=".4"/>
          <g transform="translate(0 19) scale(${stage===2 ? 0.48 : stage===4 ? 0.78 : 1})">
          <path d="M0 0V-42M0-4Q-46 3-50-23Q-11-32 0-4Q7-35 49-27Q44 0 0-4M0-19Q-30-24-30-49Q-1-47 0-19Q4-48 31-49Q24-21 0-19" fill="#87da41" stroke="#255a37" stroke-width="4"/>
          <path d="M-38-18L0-4L36-20" fill="none" stroke="#d1f26a" stroke-width="3"/>
          <g transform="translate(-23 -28)">${crown}</g><g transform="translate(22 -34) scale(.84)">${crown}</g></g>
          ${stage===2||stage===5?'<g transform="translate(62 -20)"><g class="hover">'+drop+'</g></g>':""}`;
    }
    function garden(s, show, footer, note, submit) {
        const names = ["Rake","Sow seed","Water me","Pick berries","Bloom in","Water again","Pick in"];
        const beds = s.garden.map((stage,i)=>`<g transform="translate(${108+i*192} 97)">
            <rect x="-92" y="-47" width="184" height="109" rx="22" fill="#edac62" stroke="#794833" stroke-width="3"/>
            <rect x="-88" y="-45" width="176" height="101" rx="19" fill="${stage?'#965238':'#b77f50'}" stroke="#714629" stroke-width="5"/>
            ${[-25,-4,17].map(y=>stage ? `<path d="M-69 ${y}h138" stroke="#693721" stroke-width="8" stroke-linecap="round"/>` :
                `<path d="M-60 ${y}l-7-12 15 6 7-9 5 15m60 1-4-14 9 7 11-7-3 14" fill="#83bf49"/>`).join("")}
            <g id="crop${i}"></g><g id="caption${i}"></g></g>`).join("");
        const tools = ["Rake",s.gold?"Gold × "+s.gold:"Seeds × "+s.seeds,"Water","Basket"].map((name,i)=>`<g transform="translate(${75+150*i} 195)">
            <rect x="-69" y="-30" width="138" height="81" rx="14" fill="#ffedbb" stroke="#945727" stroke-width="3"/>
            ${icons[i]}${label(0,43,name)}</g>`).join("");
        show("Berry garden",frame(`<rect y="54" width="600" height="196" fill="#9dd361"/>
          <path d="M0 40H600" stroke="#ab774c" stroke-width="9"/>
          ${Array.from({length:21},(_,i)=>`<path transform="translate(${i*30} 0)" d="M-8 56V30L0 22L8 30V56" fill="#ffefc9" stroke="#b88252" stroke-width="2"/>`).join("")}
          ${beds}${tools}<g id="toolGhost"></g>`)+footer);
        note("Follow each bed’s label. Drag tools to soil and berries to basket.");
        const svg=document.getElementById("scene"), ghost=svg.querySelector("#toolGhost");
        const shown=[];
        function refresh(now) {
            let changed=false;
            s.garden.forEach((stage,i)=>{
                if (shown[i]!==stage) {
                    if (shown[i]!==undefined) changed=true;
                    svg.querySelector("#crop"+i).innerHTML=plant(stage,s.gold_beds?.[i]);
                    shown[i]=stage;
                } else if (stage!==4 && stage!==6) return;
                const left=Math.max(0,(s.due?.[i]||0)-now);
                svg.querySelector("#caption"+i).innerHTML=label(0,45,(s.gold_beds?.[i]?"★ ":"")+names[stage]+(left?" "+clock(left):""));
            });
            if (changed) note(s.garden.includes(3)?"Berries are ripe! Drag them into the basket.":"Flowers are open! Drag the watering can to them.");
        }
        refresh(Math.floor(Date.now()/1000));
        let source, tool;
        drag(svg,(x,y)=>{
            source=bedAt(x,y);
            tool=y>=162 ? Math.floor(x/150) : -1;
            if (source>=0 && s.garden[source]===3) ghost.innerHTML=s.gold_beds?.[source]?goldenBerries:berries;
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
            const stage=s.garden[bed];
            if ((stage===5?2:stage)!==tool) return note(["Rake this bed first.","Drag a seed here.","Water this sprout.","Drag the berries into the basket.","Wait for flowers to open.","Water the flowers again.","Wait for bright red berries."][stage]);
            submit(["rake","plant","water"][tool],bed);
        });
        return {refresh};
    }
    function pond(s, show, footer, note, submit) {
        show("Silverfin pier", frame(`
            <defs><linearGradient id="depth" x2="0" y2="1"><stop stop-color="#35bfc1"/><stop offset="1" stop-color="#14608a"/></linearGradient></defs>
            <g transform="translate(438 69)" stroke="#704539" stroke-width="2">
              <path d="M-57 0Q-27-20 0-11Q30-21 53 0Z" fill="#967968"/>
              <path d="M-16-6L-9-45H9L16-6Z" fill="#fff3cb"/><path d="M-12-33H12L14-21H-14Z" fill="#ee6753"/>
              <path d="M-10-45V-56H10V-45Z" fill="#ffde55"/><path d="M-15-56L0-66L15-56Z" fill="#d9554a"/></g>
            <path d="M200 22q7-3 12 6q4-9 12-7M240 37q7-4 12 5q6-9 12-7" fill="none" stroke="#35546a" stroke-width="3"/>
            <rect y="69" width="600" height="181" fill="#36a5bd"/>
            <path d="M0 88Q100 68 230 89T600 85V250H0Z" fill="url(#depth)"/>
            ${Array.from({length:18},(_,i)=>`<path d="M${i*137%570} ${80+(i*61)%160}q8 4 16 0t16 0" fill="none" stroke="#86d7dc" stroke-width="3"/>`).join("")}
            <g fill="#175d78" opacity=".7" class="shoal">
            ${[0,1,2].map(i=>`<g transform="translate(${254+i*110} ${120+i%2*71})">
              <path d="M-29 0Q-17-15-3-11L7-19L9-9L14-4L28-10V10L14 4Q-8 21-29 0" fill="#74dfcf" stroke="#145370" stroke-width="3"/>
              <circle cx="-16" cy="-2" r="3"/><path d="M-6-8q5 7 0 16M3-7q5 6 0 13" fill="none" stroke="#fff0a5" stroke-width="3"/>
              <circle cx="-35" cy="-9" r="3" fill="#e6ffff"/></g>`).join("")}</g>
            <g stroke="#653a24" stroke-width="4">
            <path d="M0 169H148V250H0" fill="#d99856"/><path d="M0 195H148M0 222H148"/>
            <path d="M39 198Q78 58 162 82" fill="none" stroke-width="7" stroke="${s.mail?.days.length>=7?"#ffd34d":"#653a24"}"/>
            ${s.mail?.days.length>=7?'<circle cx="57" cy="157" r="11" fill="#ffd34d"/><circle cx="57" cy="157" r="4" fill="#376d88"/>':""}
            <path d="M39 198L53 162" stroke="#ffbf57" stroke-width="13"/></g>
            <rect x="214" y="92" width="355" height="127" rx="44" stroke="#bbf6eb" stroke-width="3" stroke-dasharray="9 8" fill="#70dcce" fill-opacity=".18"/>
            ${label(75,242,"Pier")}
            <line id="line" x1="162" y1="82" x2="101" y2="190" stroke="white" stroke-width="2"/>
            <g id="float" transform="translate(101 190)">
            ${s.star?'<path d="M-32-34l5 10 12 2-9 8 2 11-10-5-10 5 2-11-9-8 12-2Z" fill="#ffd34a" stroke="#834617" stroke-width="2"/>':""}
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
        return {close:()=>clearTimeout(timer)};
    }
    return {garden,pond,plant,clock};
})();
