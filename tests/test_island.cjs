// Run with node --test tests/test_island.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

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
    const view = {state, codes:{A:".-"}, clues:["A"],day:"today",student:"test"};
    root.dataset.view=JSON.stringify(view);
    root.dataset.catalog=JSON.stringify([["Pip"],["Sun coin"],["Meadow"],[0],["Blue"]]);
    let requests=0;
    let tick;
    vm.runInNewContext(fs.readFileSync("morsepi/static/island-scenes.js","utf8")+"\n"+fs.readFileSync("morsepi/static/island.js","utf8"), {
        setInterval(fn){ tick=fn; },
        document:{body:{},getElementById:get,querySelector:()=>({content:"test"})},
        MutationObserver:class {observe(){}}, clearTimeout, AbortSignal,
        fetch:async (url, options)=>{
            assert.equal(url,"/touch/island");
            const body=JSON.parse(options.body);
            assert.equal(body.revision,0);
            assert.equal(body.answer,requests++ ? ".-" : ".");
            if(requests===1) return {ok:false,json:async()=>({message:"Try again"})};
            return {ok:true,json:async()=>({...view,message:"Rescued Pip!",state:{...state,revision:1,energy:2,buddy:0,finds:[1,0,0,0]}})};
        }
    });
    async function tap(action) {
        const dataset=action==="map"?{place:"0"}:{action,choice:"0"};
        root.listeners.click({target:{closest:()=>({dataset})}});
        await new Promise(resolve=>setImmediate(resolve));
    }
    await tap("map");
    assert.match(get("content").innerHTML,/Call Pip/);
    await tap("dot"); await tap("explore");
    assert.equal(get("notice").textContent,"Try again");
    assert.equal(get("energy").textContent,"3 trips");
    Object.assign(state,{garden:[4,6,3],due:[1,2,0]});
    await tap("dot"); await tap("dash"); await tap("explore");
    assert.equal(get("energy").textContent,"2 trips");
    assert.match(get("content").innerHTML,/Rescued Pip/);
    await tap("book");
    assert.match(get("content").innerHTML,/data-action="buddy"/);
    tick();
    assert.match(get("hint").textContent,/Pick 4 berries · Water 1 bed/);
});
