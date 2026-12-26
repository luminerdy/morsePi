// Run with: node --test tests/test_arcade_game.cjs (no npm dependencies).
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('morsepi/static/arcade.js', 'utf8');

function game() {
    let now = 2000, frame, pad = null, requests = 0, fail = false, exhausted = false, returnAction, destination;
    const nodes = new Map();
    const node = id => {
        if (!nodes.has(id)) nodes.set(id, {disabled:false, hidden:false, textContent:'', listeners:{},
            addEventListener(type, fn) { this.listeners[type] = fn; }});
        return nodes.get(id);
    };
    let points = [], rover = null;
    const context = {fillRect() {}, beginPath() { points = []; },
        moveTo(x,y) { points.push([x,y]); }, lineTo(x,y) { points.push([x,y]); }, closePath() {},
        fill() { if (this.fillStyle === '#ffb34f') rover = [...points[0]]; }};
    node('maze').getContext = () => context;
    node('maze').width = 504; node('maze').height = 360;
    const arrows = ['up','down','left','right'].map(dir => {
        const button = node(`arrow-${dir}`); button.dataset = {direction:dir}; return button;
    });
    const document = {body:{dataset:{remaining:'300',student:'pappy'}}, hidden:false, listeners:{},
        getElementById:node, querySelector:() => ({content:'csrf'}), querySelectorAll:() => arrows,
        addEventListener(type, fn) { this.listeners[type] = fn; }};
    const sandbox = {document, performance:{now:() => now},
        navigator:{getGamepads:() => [pad]}, AbortSignal, console,
        requestAnimationFrame:fn => { frame = fn; }, window:{addEventListener() {},
            setTimeout(fn) { returnAction = fn; }, location:{assign(path) { destination = path; }}},
        fetch:async (_url, options) => {
            requests++;
            assert.equal(JSON.parse(options.body).student, 'pappy');
            if (fail) throw new Error('Connection lost');
            return {ok:true,json:async () => ({token:'paid',seconds:5,remaining:exhausted ? 0 : 300-requests*5})};
        }};
    vm.runInNewContext(source, sandbox);
    return {node, document, requests:() => requests, rover:() => rover,
        tick(ms=150) { now += ms; frame(now); },
        pad(value) { pad = value; }, fail() { fail = true; }, exhaust() { exhausted = true; },
        returnToPractice() { returnAction(); return destination; },
        click(id) { node(id).listeners.click(); },
        tap(dir) { node(`arrow-${dir}`).listeners.pointerdown({preventDefault() {}}); },
        key(key) { document.listeners.keydown({key,repeat:false,preventDefault() {}}); },
        async flush() { await new Promise(resolve => setImmediate(resolve)); }};
}

test('all crystals and patrol spawn points are reachable', () => {
    const rows = [...source.matchAll(/"([#.]{21})"/g)].map(match => match[1]);
    assert.equal(rows.length, 15);
    const cells = new Set();
    rows.forEach((row,y) => [...row].forEach((c,x) => { if(c === '.') cells.add(`${x},${y}`); }));
    const seen = new Set(['1,1']), queue = [[1,1]];
    while(queue.length) {
        const [x,y] = queue.pop();
        for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
            const key = `${a},${b}`;
            if(cells.has(key) && !seen.has(key)) { seen.add(key); queue.push([a,b]); }
        }
    }
    assert.deepEqual(seen, cells);
});

test('pause stops play and renewal; resume keeps the allowance', async () => {
    const g = game();
    g.click('playButton'); await g.flush();
    assert.equal(g.node('gameOverlay').hidden, true);
    g.key('ArrowRight');
    g.tick(); assert.match(g.node('gameScore').textContent, /^1 crystals/);
    g.click('pauseButton');
    const before = g.node('gameScore').textContent;
    g.tick(6000);
    assert.equal(g.node('gameScore').textContent, before);
    assert.equal(g.requests(), 1);
    g.click('playButton'); await g.flush();
    assert.equal(g.requests(), 2);
    assert.equal(g.node('gameOverlay').hidden, true);
});

test('failed renewal freezes gameplay and shows recovery message', async () => {
    const g = game(); g.click('playButton'); await g.flush();
    g.key('ArrowRight');
    g.tick(); const before = g.node('gameScore').textContent;
    g.fail(); g.tick(5000); await g.flush(); g.tick(5000);
    assert.equal(g.node('gameScore').textContent, before);
    assert.equal(g.node('gameOverlay').hidden, false);
    assert.match(g.node('gameMessage').textContent, /Connection lost/);
});

test('gamepad action is edge triggered; disconnection pauses', async () => {
    const g = game();
    const pad = {connected:true,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]};
    pad.buttons[0].pressed = true; g.pad(pad); g.tick(); await g.flush();
    g.tick(); g.tick();
    assert.equal(g.requests(),1);
    assert.equal(g.node('gameOverlay').hidden,true);
    g.pad(null); g.tick();
    assert.equal(g.node('gameOverlay').hidden,false);
    assert.match(g.node('gameMessage').textContent,/Reconnect/);
});

test('hiding the page while authorization is pending cannot resume play', async () => {
    const g = game(); g.click('playButton');
    g.document.hidden = true; g.document.listeners.visibilitychange();
    await g.flush();
    assert.equal(g.node('gameOverlay').hidden,false);
    assert.equal(g.node('pauseButton').disabled,true);
});

test('last paid lease stops the game and returns to practice', async () => {
    const g = game(); g.exhaust(); g.click('playButton'); await g.flush();
    g.tick(5001);
    assert.equal(g.node('gameOverlay').hidden,false);
    assert.equal(g.node('playButton').disabled,true);
    assert.equal(g.node('playTime').textContent,'0:00');
    assert.equal(g.returnToPractice(),'/touch/daily');
});

test('Micro raw D-mode hat axes move the rover in all four directions', async () => {
    const g = game();
    const pad = {id:'8BitDo Micro gamepad (Vendor: 2dc8 Product: 9020)',mapping:'',connected:true,
        buttons:Array.from({length:16},()=>({pressed:false})), axes:Array(8).fill(0)};
    g.pad(pad); g.click('playButton'); await g.flush();
    pad.axes[6] = 1; g.tick(1900); const origin = g.rover();
    assert.ok(origin);
    pad.axes[6] = -1; g.tick(); assert.deepEqual(g.rover(),[origin[0]-24,origin[1]]);
    pad.axes[6] = 0; pad.axes[7] = 1; g.tick(); assert.deepEqual(g.rover(),[origin[0]-24,origin[1]+24]);
    pad.axes[7] = -1; g.tick(); assert.deepEqual(g.rover(),[origin[0]-24,origin[1]]);
    pad.axes[7] = 0; pad.axes[6] = 1; g.tick(); assert.deepEqual(g.rover(),origin);
    assert.match(g.node('controllerStatus').textContent,/Micro connected/);
});

test('Micro raw Start pauses; shoulder and home buttons do not become controls', async () => {
    const g = game();
    const pad = {id:'8BitDo Micro gamepad',mapping:'',connected:true,
        buttons:Array.from({length:16},()=>({pressed:false})),axes:Array(8).fill(0)};
    g.pad(pad); g.click('playButton'); await g.flush();
    pad.axes[6] = 1; pad.buttons[9].pressed = true; pad.buttons[12].pressed = true; g.tick();
    assert.equal(g.node('gameOverlay').hidden,true);
    assert.match(g.node('gameScore').textContent,/^1 crystals/);
    pad.buttons[11].pressed = true; g.tick();
    assert.equal(g.node('gameOverlay').hidden,false);
});

test('standard-mapped Micro keeps standard Start and D-pad buttons', async () => {
    const g = game();
    const pad = {id:'8BitDo Micro gamepad',mapping:'standard',connected:true,
        buttons:Array.from({length:16},()=>({pressed:false})),axes:Array(8).fill(0)};
    g.pad(pad); pad.buttons[9].pressed = true; g.tick(); await g.flush();
    assert.equal(g.node('gameOverlay').hidden,true);
    pad.buttons[9].pressed = false; pad.buttons[13].pressed = true; g.tick();
    assert.match(g.node('gameScore').textContent,/^1 crystals/);
});

test('touch play starts still and each arrow tap moves exactly one square', async () => {
    const g = game(); g.click('playButton'); await g.flush();
    g.tick(1900); const origin = g.rover();
    assert.match(g.node('gameScore').textContent,/^0 crystals/);
    g.tap('right'); g.tick(10);
    assert.deepEqual(g.rover(),[origin[0]+24,origin[1]]);
    g.tick(500); g.tick(500);
    assert.deepEqual(g.rover(),[origin[0]+24,origin[1]]);
    assert.match(g.node('gameScore').textContent,/^1 crystals/);
    g.tap('left'); g.tap('down'); g.tap('down'); g.tick(10);
    assert.deepEqual(g.rover(),[origin[0],origin[1]+48]);
});

test('blocked touch tap neither keeps moving nor queues a later turn', async () => {
    const g = game(); g.click('playButton'); await g.flush();
    g.key('ArrowRight'); g.tick(1900); const position = g.rover();
    // (2,2) is a wall: down at (2,1) must stop immediately.
    g.tap('down'); g.tick(10); g.tick(300);
    assert.deepEqual(g.rover(),position);
    g.tap('right'); g.tick(10); g.tick(300);
    assert.deepEqual(g.rover(),[position[0]+24,position[1]]);
});

test('touch input cannot move while paused or when its paid lease expired', async () => {
    const g = game(); g.click('playButton'); await g.flush();
    g.tick(1900); const position = g.rover();
    g.click('pauseButton'); g.tap('right'); g.tick(10);
    assert.deepEqual(g.rover(),position);
    g.click('playButton'); await g.flush();
    g.fail(); g.tick(5001); g.tap('down'); await g.flush(); g.tick(10);
    assert.deepEqual(g.rover(),position);
});
