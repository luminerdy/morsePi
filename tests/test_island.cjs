// Run with node --test tests/test_island.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

test("quest uses existing finds and guides the crew through all four lights",()=>{
    const quest=vm.runInNewContext(fs.readFileSync("morsepi/static/island-story.js","utf8")+"\nislandQuest");
    const catalog=[["Pip"],["Sun coin"],["Meadow","Cove","Woods","Peak"],[0,30,60,100]];
    const state={open:1,finds:[2,0,0,0],garden:[0,0,0],seeds:1,bait:1,energy:2,coins:20,buddy:0};
    const view={state,lights:[false,false,false,false],known:0,beaconPrompt:["IN",0],day:"today"};
    const next=()=>quest(view,catalog).to;
    assert.equal(next(),"practice");
    view.known=2;
    assert.equal(next(),"garden");
    state.berries=2;
    assert.equal(next(),"home");
    Object.assign(state,{hearts:1,energy:0});
    assert.equal(next(),"daily");
    state.finds[0]=6;
    view.lights[0]=true;
    assert.equal(next(),"market");
    state.coins=40;
    assert.equal(next(),"place");
    state.open=2;
    assert.equal(next(),"pond");
    view.lights=[true,true,true,false];
    state.open=3;
    assert.equal(next(),"practice");
    view.lights[3]=true;
    assert.equal(next(),"signal");
    state.beacon=true;
    assert.equal(next(),"end");
});

test("tap a map location, retry a clue, rescue a companion and open the field book", async () => {
    const nodes = {};
    const get = id => nodes[id] ||= {
        dataset:{}, listeners:{}, setAttribute(){}, classList:{toggle(){}},
        addEventListener(name, fn){ this.listeners[name]=fn; },
        showModal(){this.open=true;}, close(){this.open=false;}
    };
    const root = get("island");
    const state = {revision:0, coins:0,energy:3,buddy:-1,roof:0,garden:[0,0,0],open:1,finds:[0,0,0,0]};
    Object.assign(state,{due:[0,0,0],snack_at:0,berries:0});
    const view = {state, known:5, beaconPrompt:["HOME",0],day:"today",student:"test",lights:[false,false,false,false]};
    state.mail={letters:"",days:[]};
    state.stars=[];
    view.nature=[{left:3,next:true},{left:7,next:false}];
    Object.assign(state,{star:0,gold:0,maps:0});
    view.rewards={today:5,next:5,review:0,gift:{coins:4,letters:"A",days:1,returns:0,trips:1,blocks:1}};
    root.dataset.view=JSON.stringify(view);
    root.dataset.catalog=JSON.stringify([["Pip","Clover"],["Sun coin"],["Meadow"],[0],["Blue"]]);
    let requests=0;
    let finale=false;
    let tick, poll, signal={morse:"",decoded:""};
    vm.runInNewContext(["island-story","island-scenes","island-nature","island"].map(name=>fs.readFileSync("morsepi/static/"+name+".js","utf8")).join("\n"), {
        setInterval(fn){ tick=fn; },
        document:{body:{},getElementById:get,querySelector:()=>({content:"test"})},
        MutationObserver:class {observe(){}}, AbortSignal,
        setTimeout(fn){ poll=fn; return fn; },
        clearTimeout(fn){ if(fn===poll) poll=null; },
        fetch:async (url, options)=>{
            if (url==="/live-key") return {ok:true,json:async()=>signal};
            assert.equal(url,"/touch/island");
            const body=JSON.parse(options.body);
            if (body.prepare) return {ok:true,json:async()=>({target:body.action==="beacon"?"HOME"[view.beaconPrompt[1]]:"N"})};
            if (body.action==="nature") {
                assert.equal(body.answer,1);
                return {ok:true,json:async()=>({...view,state:{...state,revision:2,energy:2,buddy:0,finds:[1,0,0,0],stars:[0]}})};
            }
            if (body.action==="mail") {
                return {ok:true,json:async()=>({...view,surprises:1,state:{...state,mail:{letters:"A",days:["today"]}},
                    rewards:{...view.rewards,gift:{letters:"",days:0,returns:0,trips:0,blocks:0,coins:0}}})};
            }
            if (body.action==="unwrap") return {ok:true,json:async()=>({...view,surprises:0,state:{...state,gold:1}})};
            if (finale) {
                if (body.action==="beacon") {
                    assert.equal(body.answer,"key");
                    view.beaconPrompt[1]++;
                }
                return {ok:true,json:async()=>({...view,lights:[true,true,true,true],
                    state:{...state,finds:[6,6,6,6],beacon:view.beaconPrompt[1]===4}})};
            }
            assert.equal(body.revision,0);
            assert.equal(body.answer,"key");
            requests++;
            if(requests===1) return {ok:false,json:async()=>({message:"Try again"})};
            view.nature[0]={left:0,name:"Aye-aye",options:["Tail","Finger","Nose"],fact:"Taps wood",signal:".-",clue:"Middle finger",question:"What taps?"};
            return {ok:true,json:async()=>({...view,message:"Rescued Pip!",state:{...state,revision:1,energy:2,buddy:0,finds:[1,0,0,0]}})};
        }
    });
    async function tap(action,choice="0") {
        const dataset=action==="map"?{place:"0"}:{action,choice};
        root.listeners.click({target:{closest:()=>({dataset})}});
        await new Promise(resolve=>setImmediate(resolve));
    }
    await tap("nature");
    assert.match(get("content").innerHTML,/3 trips left/);
    assert.doesNotMatch(get("content").innerHTML,/7 trips left|Aye-aye/);
    await tap("story");
    assert.match(get("content").innerHTML,/Rescue Pip/);
    await tap("nextQuest");
    assert.match(get("content").innerHTML,/Call Pip/);
    assert.match(get("content").innerHTML,/keyTarget">N</);
    assert.match(get("content").innerHTML,/You keyed/);
    await poll();
    assert.equal(get("keyLetter").textContent,"…");
    signal={morse:"-",decoded:"T"};
    await poll();
    assert.equal(get("keyLetter").textContent,"T");
    assert.match(get("keyMarks").textContent,/▬$/);
    signal={morse:"-.",decoded:"N"};
    await poll();
    assert.equal(get("keyLetter").textContent,"N");
    assert.match(get("keyMarks").textContent,/▬ ●$/);
    assert.equal(requests,0);
    signal={morse:"- .",decoded:"TE"};
    await poll();
    assert.match(get("keyMarks").textContent,/Tap Clear/);
    assert.doesNotMatch(get("content").innerHTML,/Listen|Hint|•|━|data-action="(dot|dash|decode)"/);
    await tap("explore");
    assert.equal(get("notice").textContent,"Try again");
    assert.equal(get("energy").textContent,"3 trips");
    Object.assign(state,{garden:[4,6,3],due:[1,2,0]});
    await tap("armTrip"); await tap("explore");
    assert.equal(get("energy").textContent,"2 trips");
    assert.match(get("content").innerHTML,/Rescued Pip/);
    assert.equal(poll,null);
    assert.match(get("content").innerHTML,/New discovery · Aye-aye/);
    await tap("map");
    assert.match(get("content").innerHTML,/Open the treasure chest/);
    assert.doesNotMatch(get("content").innerHTML,/Listen|Hint|•|━|decode/);
    await tap("nature");
    assert.match(get("content").innerHTML,/Aye-aye/);
    await tap("species");
    assert.match(get("content").innerHTML,/Taps wood/);
    await tap("readNature");
    assert.match(get("content").innerHTML,/Middle finger/);
    await tap("identify","1");
    assert.match(get("content").innerHTML,/★ Aye-aye/);
    await tap("book");
    assert.match(get("content").innerHTML,/data-action="buddy"/);
    tick();
    assert.match(get("hint").textContent,/Pick 4 berries · Water 1 bed/);
    finale=true;
    await tap("sell");
    await tap("nextQuest");
    for (const letter of "HOME") {
        assert.ok(get("content").innerHTML.includes('keyTarget">'+letter+'<'));
        await tap("beacon");
    }
    assert.match(get("content").innerHTML,/Lighthouse Keeper/);
    await tap("inbox");
    assert.match(get("content").innerHTML,/4 coins · 1 trip · 1 seed · 1 bait/);
    await tap("mail");
    assert.match(get("content").innerHTML,/Special delivery/);
    await tap("inbox");
    assert.doesNotMatch(get("content").innerHTML,/Open parcel/);
    await tap("presents");
    assert.match(get("content").innerHTML,/Tap to unwrap/);
    assert.doesNotMatch(get("content").innerHTML,/Open all|Golden seed|Star bait|Treasure map/);
    await tap("unwrap");
    assert.match(get("content").innerHTML,/Golden seed!/);
    assert.doesNotMatch(get("content").innerHTML,/undefined/);
});
