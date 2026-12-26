/* Signal Maze: original artwork and layout, with no external assets. */
(() => {
    "use strict";
    const layout = [
        "#####################",
        "#.....#.......#.....#",
        "#.###.#.#####.#.###.#",
        "#...#...#...#...#...#",
        "###.###.#.#.###.#.#.#",
        "#...#...#.#.....#...#",
        "#.###.###.#####.###.#",
        "#.....#.......#.....#",
        "#.###.#.#####.#.###.#",
        "#...#...#...#...#...#",
        "###.#.###.#.###.#.###",
        "#...#.....#.....#...#",
        "#.#######.#.#######.#",
        "#.........#.........#",
        "#####################",
    ];
    const directions = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]};
    const element = id => document.getElementById(id);
    const canvas = element("maze"), ctx = canvas.getContext("2d");
    const overlay = element("gameOverlay"), message = element("gameMessage"), title = element("overlayTitle");
    const play = element("playButton"), pauseButton = element("pauseButton");
    const score = element("gameScore"), timer = element("playTime"), controller = element("controllerStatus");
    const cell = 24;
    let crystals, player, drones, wanted = "right", facing = "right";
    let collected = 0, shields = 3, level = 1, running = false, gameOver = false;
    let remaining = Number(document.body.dataset.remaining), token = null, deadline = 0;
    let pending = false, generation = 0, lastMove = 0, lastDrone = 0, invulnerable = 0;
    let lastPadAction = false, hadPad = false;
    let continuousMovement = false;

    function open(x, y) { return layout[y]?.[x] === "."; }
    function canMove(actor, dir) {
        const [dx, dy] = directions[dir];
        return open(actor.x + dx, actor.y + dy);
    }
    function move(actor, dir) {
        if (!canMove(actor, dir)) return;
        const [dx, dy] = directions[dir]; actor.x += dx; actor.y += dy;
    }
    function positions() {
        player = {x:1, y:1};
        drones = [{x:19,y:13,color:"#f475a0"}, {x:19,y:1,color:"#b79aff"}];
        facing = wanted = "right"; invulnerable = performance.now() + 1800;
    }
    function newBoard() {
        crystals = new Set();
        layout.forEach((row, y) => [...row].forEach((tile, x) => {
            if (tile === "." && !(x === 1 && y === 1)) crystals.add(`${x},${y}`);
        }));
        positions();
    }
    function show(heading, text, label = "Resume") {
        title.textContent = heading; message.textContent = text; play.textContent = label;
        play.disabled = remaining <= 0 && deadline <= performance.now(); overlay.hidden = false;
    }
    function pause(heading = "Paused", text = "Your remaining playtime is saved for today.") {
        running = false; generation++; pauseButton.disabled = true; show(heading, text);
    }
    function finish() {
        remaining = 0; deadline = 0;
        pause("Great practice. Great play!", "Today's playtime is finished. Returning to your Daily Mission…");
        play.disabled = true;
        window.setTimeout(() => window.location.assign("/touch/daily"), 4000);
    }
    async function authorize() {
        if (pending) return;
        pending = true;
        const version = generation, sent = performance.now();
        play.disabled = true;
        try {
            const response = await fetch("/touch/arcade/play", {
                method:"POST", headers:{"Content-Type":"application/json", "X-CSRF-Token":document.querySelector('meta[name="csrf-token"]').content},
                body:JSON.stringify({action:token ? "renew" : "start", token, student:document.body.dataset.student}),
                signal:AbortSignal.timeout(5000),
            });
            const data = await response.json();
            if (!response.ok) {
                if (response.status === 403 && !data.message) { finish(); return; }
                throw new Error(data.message || data.error || "Unable to save playtime.");
            }
            token = data.token; remaining = data.remaining;
            // Request latency never extends paid time.
            deadline = sent + data.seconds * 1000;
            if (version !== generation || document.hidden) return;
            if (gameOver) { collected = 0; shields = 3; level = 1; gameOver = false; newBoard(); }
            running = true; overlay.hidden = true; pauseButton.disabled = false;
            lastMove = lastDrone = performance.now();
        } catch (error) {
            if (version === generation) pause("Game paused", `${error.message} Reload this page if needed.`);
        } finally {
            pending = false; play.disabled = remaining <= 0 && deadline <= performance.now();
        }
    }
    function collision(now) {
        if (now < invulnerable || !drones.some(d => d.x === player.x && d.y === player.y)) return false;
        shields--;
        if (shields <= 0) {
            gameOver = true;
            pause("Rover needs repairs", `You collected ${collected} crystals! Try again with your remaining playtime.`);
            play.textContent = "Play again";
        } else positions();
        return true;
    }
    function stepPlayer(dir, now) {
        facing = dir;
        move(player, dir);
        if (crystals.delete(`${player.x},${player.y}`)) collected++;
        lastMove = now;
        if (collision(now)) return true;
        if (!crystals.size) {
            level++; newBoard(); pause("Sector cleared!", `Great collecting! Sector ${level} is ready.`);
            play.textContent = "Next sector"; return true;
        }
        return false;
    }
    function update(now) {
        if (continuousMovement && now - lastMove >= 145) {
            const dir = canMove(player, wanted) ? wanted : facing;
            if (stepPlayer(dir, now)) return;
        }
        if (now - lastDrone >= Math.max(230, 400 - level * 15)) {
            drones.forEach(drone => {
                let choices = Object.keys(directions).filter(dir => canMove(drone, dir));
                const forward = choices.filter(dir => dir !== drone.back);
                if (forward.length) choices = forward;
                choices.sort((a,b) => {
                    const distance = dir => Math.abs(drone.x + directions[dir][0] - player.x) + Math.abs(drone.y + directions[dir][1] - player.y);
                    return distance(a) - distance(b);
                });
                const dir = Math.random() < .65 ? choices[0] : choices[Math.floor(Math.random() * choices.length)];
                if (dir) { move(drone, dir); drone.back = {up:"down",down:"up",left:"right",right:"left"}[dir]; }
            });
            lastDrone = now; collision(now);
        }
    }
    function polygon(x, y, points, color) {
        ctx.fillStyle = color; ctx.beginPath();
        points.forEach(([dx,dy],i) => i ? ctx.lineTo(x+dx,y+dy) : ctx.moveTo(x+dx,y+dy));
        ctx.closePath(); ctx.fill();
    }
    function draw(now) {
        ctx.fillStyle = "#071521"; ctx.fillRect(0,0,canvas.width,canvas.height);
        layout.forEach((row,y) => [...row].forEach((tile,x) => {
            if (tile === "#") {
                ctx.fillStyle = "#173e4e"; ctx.fillRect(x*cell+2,y*cell+2,20,20);
                ctx.fillStyle = "#23596a"; ctx.fillRect(x*cell+3,y*cell+2,18,2);
            }
        }));
        crystals.forEach(key => {
            const [x,y] = key.split(",").map(Number);
            polygon(x*cell+12,y*cell+12,[[0,-4],[4,0],[0,4],[-4,0]],"#71ece0");
        });
        if (now > invulnerable || Math.floor(now/140)%2) {
            const x=player.x*cell+12, y=player.y*cell+12;
            polygon(x,y,[[-9,-5],[-4,-9],[8,-6],[10,4],[3,9],[-8,7]],"#ffb34f");
            const [dx,dy] = directions[facing];
            ctx.fillStyle="#172a36"; ctx.fillRect(x+dx*4-3,y+dy*4-3,6,6);
        }
        drones.forEach(drone => {
            const x=drone.x*cell+12, y=drone.y*cell+12;
            polygon(x,y,[[0,-10],[10,0],[0,10],[-10,0]],drone.color);
            ctx.fillStyle="#152739"; ctx.fillRect(x-4,y-3,8,6);
            ctx.fillStyle="#fff"; ctx.fillRect(x-2,y-1,4,2);
        });
        score.textContent = `${collected} crystals · ${shields} shields · ${level}`;
        const seconds = remaining + Math.max(0,Math.ceil((deadline-now)/1000));
        timer.textContent = `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;
    }
    function toggle() {
        if (pending) return;
        if (running) pause(); else if (!play.disabled) authorize();
    }
    function gamepad() {
        let pads;
        try { pads = navigator.getGamepads?.(); }
        catch (_) { controller.textContent = "Use touch controls or the station's local browser for gamepad access."; return; }
        const pad = pads && [...pads].find(p => p?.connected);
        if (!pad) {
            if (hadPad && running) pause("Controller disconnected", "Reconnect or use the touch arrows.");
            lastPadAction = false; hadPad = false; return;
        }
        const rawMicro = pad.mapping !== "standard" && /8bitdo.*micro|2dc8.*9020/i.test(pad.id || "");
        controller.textContent = rawMicro ? "8BitDo Micro connected · D-pad ready" : "Gamepad connected · D-pad or left stick";
        const pressed = i => !!pad.buttons[i]?.pressed;
        // Micro D-mode exposes Linux ABS_HAT0X/Y as raw axes 6/7.
        // Its buttons 12–15 are not the standard browser D-pad buttons.
        const hatX = rawMicro ? pad.axes[6] || 0 : 0, hatY = rawMicro ? pad.axes[7] || 0 : 0;
        const x = Math.abs(hatX) > .5 ? hatX : pad.axes[0] || 0;
        const y = Math.abs(hatY) > .5 ? hatY : pad.axes[1] || 0;
        let dir = null;
        if ((!rawMicro && pressed(12)) || y < -.5) dir = "up";
        else if ((!rawMicro && pressed(13)) || y > .5) dir = "down";
        else if ((!rawMicro && pressed(14)) || x < -.5) dir = "left";
        else if ((!rawMicro && pressed(15)) || x > .5) dir = "right";
        if (dir) { wanted = dir; continuousMovement = true; }
        const action = pressed(rawMicro ? 11 : 9) || pressed(0);
        if (action && !lastPadAction) toggle();
        lastPadAction = action; hadPad = true;
    }
    function frame(now) {
        gamepad();
        if (running) {
            if (now >= deadline) {
                // Freeze during renewal: no game updates without saved time.
                if (remaining > 0) authorize(); else finish();
            } else update(now);
        }
        draw(now); requestAnimationFrame(frame);
    }
    document.querySelectorAll("[data-direction]").forEach(button => {
        button.addEventListener("pointerdown", event => {
            event.preventDefault();
            continuousMovement = false;
            const now = performance.now();
            // Each tap is one immediate step, never a buffered turn or auto-run.
            if (running && now < deadline) stepPlayer(button.dataset.direction, now);
        });
    });
    document.addEventListener("keydown", event => {
        const dir = {ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"}[event.key];
        if (dir) { event.preventDefault(); wanted = dir; continuousMovement = true; }
        if (["Enter"," "].includes(event.key) && !event.repeat) { event.preventDefault(); toggle(); }
        if (event.key === "Escape" && (running || pending)) { event.preventDefault(); pause(); }
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
    window.addEventListener("blur", () => { if (running || pending) pause(); });
    window.addEventListener("gamepaddisconnected", () => { if (running) pause("Controller disconnected", "Reconnect or use the touch controls."); });
    play.addEventListener("click", toggle);
    pauseButton.addEventListener("click", () => pause());
    newBoard(); requestAnimationFrame(frame);
})();
