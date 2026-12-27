const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

function scene(name, garden=[0,1,3]) {
    let timer;
    const calls = [];
    const svg = {
        getBoundingClientRect:()=>({left:20,top:10,width:300,height:125}),
        setPointerCapture(){}, querySelector:()=>({setAttribute(){}})
    };
    const scenes = vm.runInNewContext(fs.readFileSync("morsepi/static/island-scenes.js","utf8")+"\nIslandScenes", {
        document:{getElementById:()=>svg}, Math:Object.assign(Object.create(Math),{random:()=>0}),
        setTimeout(fn){timer=fn; return 1;}, clearTimeout(){timer=null;}
    });
    const {close,refresh} = scenes[name]({garden,seeds:3,bait:4},()=>{},"",()=>{},(...args)=>calls.push(args));
    const touch = (x,y)=>({pointerId:1,clientX:20+x/2,clientY:10+y/2});
    function drag(x,y,u,v,cancel=false) {
        svg.onpointerdown(touch(x,y));
        svg.onpointermove(touch(u,v));
        if (cancel) svg.onpointercancel(touch(u,v));
        else svg.onpointerup(touch(u,v));
    }
    return {calls,drag,close,refresh,tick:()=>timer(),pending:()=>!!timer};
}

test("a flower can be watered as soon as it opens in the current scene",()=>{
    const garden=[4,6,0];
    const {calls,drag,refresh}=scene("garden",garden);
    drag(375,195,108,97);
    drag(300,97,525,195);
    assert.deepEqual(calls,[]);
    garden[0]=5;
    garden[1]=3;
    refresh(1000);
    drag(375,195,108,97);
    drag(300,97,525,195);
    assert.deepEqual(calls,[["water",0],["pick",1]]);
});

test("scaled garden drags select the right bed and harvest only into the basket",()=>{
    const {calls,drag}=scene("garden");
    drag(75,195,108,97,true);
    drag(75,195,108,97);
    drag(225,195,300,97);
    drag(492,97,75,195);
    drag(492,97,525,195);
    assert.deepEqual(calls,[["rake",0],["plant",1],["pick",2]]);
});

test("only a long tug pulled onto the pier lands a fish",()=>{
    const {calls,drag,tick,pending,close}=scene("pond");
    const cast=()=>drag(101,190,330,140);
    const pull=()=>drag(330,140,101,190);
    cast(); tick(); pull();
    assert.equal(pending(),false);
    cast(); tick(); tick(); tick(); tick();
    assert.deepEqual(calls,[]);
    cast(); tick(); tick(); tick(); pull(); pull();
    assert.deepEqual(calls,[["fish",0]]);
    close();
    assert.equal(pending(),false);
});

test("leaving the pier cancels a pending bite",()=>{
    const {drag,close,pending}=scene("pond");
    drag(101,190,330,140);
    assert.equal(pending(),true);
    close();
    assert.equal(pending(),false);
});
