// The website's floor plan as a small restaurant in 3D. The plan's own buttons become the labels above the
// tables, so tapping, the keyboard and the counts work the same with or without it.
// The models are those of the POS floor (resources/blender). One hundredth of the plan is 5.5 cm.

const UNIT = 0.055;
const COLOURS = { free: 0x22a352, seated: 0xf0611f, kitchen: 0x3f74ff, bill: 0x9a5cf5 };
const SHIRTS = [0x4f7cac, 0xc2645a, 0x5f9d6b, 0x8a6bb0, 0xd19a3e, 0x4e9ca3];
const KITCHEN = [1.75, 1, -2.95];
const COUNTER = [-1.45, 1.2, -2.95];

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const mix = (from, to, amount) => from + (to - from) * amount;
const settle = (t) => 1 - (1 - t) ** 3;
const spring = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const glide = (t) => t * t * (3 - 2 * t);

/**
 * Resolves once the room is drawn and has proved quick enough, still unseen: `reveal()` then puts it in place
 * of the flat plan. Rejects when this device cannot draw it well.
 * `tap` enables serving tables. A recovery attempt uses a smaller drawing buffer and shadow map.
 */
export async function createRoom(root, buttons, tap, lowQuality, onLost) {
    const THREE = await import(root.dataset.three);
    const models = (await new THREE.GLTFLoader().loadAsync(root.dataset.models)).scene;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, failIfMajorPerformanceCaveat: true });
    const canvas = renderer.domElement;
    const small = matchMedia('(max-width: 720px)').matches;
    let ratio = lowQuality ? 1 : Math.min(devicePixelRatio, small ? 1.75 : 2);
    renderer.setPixelRatio(ratio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false; // only drawn again while something moves

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    const sky = new THREE.HemisphereLight(0xffe2bd, 0x3a2a20, 1.5);
    scene.add(sky);
    const lamp = new THREE.DirectionalLight(0xffd9a8, 2.5);
    lamp.position.set(-3.5, 7, 3.5);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(small || lowQuality ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    Object.assign(lamp.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6 });
    scene.add(lamp);

    // ---------- Building blocks ----------
    const paints = new Map();
    const paint = (colour) => paints.get(colour) ?? paints.set(colour, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.85 })).get(colour);
    const box = new THREE.BoxGeometry(1, 1, 1);
    const rod = new THREE.CylinderGeometry(1, 1, 1, 12);
    const place = (parent, geometry, material, [sx, sy, sz], [x, y, z]) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.scale.set(sx, sy, sz);
        mesh.position.set(x, y, z);
        mesh.receiveShadow = geometry === box;
        parent.add(mesh);
        return mesh;
    };
    const shirts = new Map();
    const shirt = (colour, cloth) => {
        if (!shirts.has(colour)) {
            shirts.set(colour, cloth.clone());
            shirts.get(colour).color.set(colour);
        }
        return shirts.get(colour);
    };
    const model = (name, parent, x = 0, y = 0, z = 0, turn = 0) => {
        const copy = models.getObjectByName(name).clone();
        copy.traverse((part) => {
            if (part.isMesh) part.castShadow = part.receiveShadow = true;
        });
        copy.position.set(x, y, z);
        copy.rotation.set(0, turn, 0);
        parent.add(copy);
        return copy;
    };
    // A disc that fades out towards its edge: light on the floor, and steam.
    const glow = new THREE.CircleGeometry(1, 40);
    const points = glow.attributes.position;
    const fade = new Float32Array(points.count * 4).fill(1);
    for (let i = 0; i < points.count; i++) fade[i * 4 + 3] = i ? 0 : 1;
    glow.setAttribute('color', new points.constructor(fade, 4));
    const light = (colour, opacity) => new THREE.MeshBasicMaterial({ color: colour, opacity, vertexColors: true, transparent: true, depthWrite: false });
    const colours = Object.fromEntries(Object.entries(COLOURS).map(([state, colour]) => [state, paint(colour).color]));

    // ---------- The room ----------
    place(scene, box, paint(0x4a3325), [6.7, 0.16, 6.7], [0, -0.1, 0]);
    for (let i = 0; i < 16; i++) place(scene, box, paint([0x94683f, 0x8a603a, 0x9d7046][i * 7 % 3]), [0.4, 0.04, 6.6], [-3.09 + i * 0.412, 0, 0]);
    place(scene, box, paint(0xc9ab82), [6.7, 0.95, 0.1], [0, 0.45, -3.3]);
    place(scene, box, paint(0x6d4a30), [6.7, 0.06, 0.14], [0, 0.95, -3.3]);
    model('BarCounter', scene, COUNTER[0], 0, COUNTER[2]);
    model('Kitchen', scene, KITCHEN[0], 0, KITCHEN[2]);
    for (const [x, z] of [[-3.05, -2.9], [3.05, -2.9], [-3.05, 3.05], [3.05, 3.05]]) model('Plant', scene, x, 0.02, z);

    // Bulbs on a string, sagging between four posts.
    const bulbs = [];
    const posts = [[-3.25, 3.2], [-3.25, -3.2], [3.25, -3.2], [3.25, 3.2]];
    for (const [x, z] of posts) place(scene, rod, paint(0x2f241c), [0.03, 2.1, 0.03], [x, 1.05, z]).castShadow = true;
    const hang = ([ax, az], [bx, bz], t) => new THREE.Vector3(mix(ax, bx, t), 2.08 - 1.5 * t * (1 - t), mix(az, bz, t));
    for (let side = 0; side < 3; side++) {
        for (let i = 0; i < 12; i++) {
            const from = hang(posts[side], posts[side + 1], i / 12);
            const to = hang(posts[side], posts[side + 1], (i + 1) / 12);
            place(scene, box, paint(0x2f241c), [0.016, 0.016, from.distanceTo(to)], from.clone().lerp(to, 0.5).toArray()).lookAt(to);
            if (!i) continue;
            const bulb = place(scene, rod, new THREE.MeshBasicMaterial({ color: 0xffd58a }), [0.035, 0.075, 0.035], [from.x, from.y - 0.05, from.z]);
            const halo = place(scene, glow, light(0xffb347, 0.4), [0.17, 0.17, 0.17], [from.x, from.y - 0.05, from.z]);
            bulbs.push({ bulb, halo, beat: bulbs.length * 1.7 });
        }
    }

    // ---------- Tables, with everything that can stand on them ready but hidden ----------
    const tables = buttons.map((button, index) => {
        const [x, y, w, h] = ['left', 'top', 'width', 'height'].map((side) => parseFloat(button.style[side]));
        const count = button.querySelectorAll('i').length;
        const round = button.classList.contains('round');
        const [width, depth] = [w * UNIT, h * UNIT];
        const group = new THREE.Group();
        group.position.set((x + w / 2 - 50) * UNIT, 0.02, (y + h / 2 - 47) * UNIT + 0.42);
        scene.add(group);

        model(round ? 'TopRound' : 'TopSquare', group, 0, 0.73, 0).scale.set(width, 1, depth);
        if (round) model('Pedestal', group).scale.set(width / 0.72, 1, width / 0.72);
        else for (const sx of [-1, 1]) for (const sz of [-1, 1]) model('Leg', group, sx * (width / 2 - 0.08), 0, sz * (depth / 2 - 0.08));

        const seats = Array.from({ length: count }, (_, i) => {
            if (round) {
                const angle = 2 * Math.PI * i / count + 0.4;
                const reach = width / 2 + 0.16;
                return [Math.cos(angle) * reach, Math.sin(angle) * reach, Math.PI / 2 - angle];
            }
            const side = count / 2;
            const back = i < side;
            return [((i % side + 0.5) / side - 0.5) * width, (back ? -1 : 1) * (depth / 2 + 0.16), back ? Math.PI : 0];
        });
        const prop = (object, more) => ({ object, home: object.position.clone(), size: object.scale.x, at: 0, goal: 0, wait: 0, ...more });
        const guests = [];
        const meals = [];
        seats.forEach(([sx, sz, turn], i) => {
            model('Chair', group, sx, 0, sz, turn);
            if (count > 4 && i % 3 === 2) return; // a big table is rarely full
            const guest = model('Guest', group, sx, 0, sz, turn);
            guest.traverse((part) => {
                if (part.isMesh && part.material.name === 'Shirt') part.material = shirt(SHIRTS[(index * 2 + i) % SHIRTS.length], part.material);
            });
            guests.push(prop(guest, { turn, ms: 520 }));
            const reach = Math.hypot(sx, sz);
            const pull = (reach - 0.3) / reach;
            meals.push(prop(model('Meal', group, sx * pull, 0.76, sz * pull, turn), { ms: 950, from: KITCHEN }));
        });
        const bill = prop(model('Bill', group, 0, 0.76, 0, 0.3), { ms: 600, drop: 0.9 });
        bill.size = 1.5;

        const patch = place(scene, glow, light(COLOURS.free, 0.95), [width / 2 + 0.75, depth / 2 + 0.75, 1], [group.position.x, 0.03 + index * 0.0005, group.position.z]);
        patch.rotation.x = -Math.PI / 2;
        return { button, group, guests, meals, bill, patch, lift: 0, reach: Math.max(width, depth) / 2 + 0.25, state: null };
    });
    const props = tables.flatMap((table) => [...table.guests, ...table.meals, table.bill]);

    // ---------- Daylight: 0 is late afternoon, 1 is night with the bulbs on ----------
    let night = 1;
    let dark = 1;
    const [sun, moon] = [0xfff1d6, 0xffd9a8].map((colour) => paint(colour).color);
    const shine = (ease) => {
        dark = mix(dark, night, ease);
        sky.intensity = mix(2.9, 1.5, dark);
        lamp.intensity = mix(3.6, 2.5, dark);
        lamp.color.copy(sun).lerp(moon, dark);
    };

    // ---------- What each state looks like ----------
    const send = (list, goal, wait = 0, gap = 0) => list.forEach((prop, i) => {
        if (prop.goal === goal) return;
        Object.assign(prop, { goal, wait: wait + i * gap });
    });
    const flights = [];
    const slip = new THREE.PlaneGeometry(0.2, 0.28);
    const paper = new THREE.MeshBasicMaterial({ color: 0xffffff, side: 2 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xffc53d, roughness: 0.35, emissive: 0x7a4b00 });
    const fly = (geometry, material, size, from, to, ms, wait = 0) => {
        const object = place(scene, geometry, material, size, from);
        object.visible = false;
        flights.push({ object, from, to, ms, wait, at: 0 });
    };
    const show = (table, state, moving = true) => {
        const was = table.state;
        table.state = state;
        send(table.guests, state === 'free' ? 0 : 1, 0, 110);
        send(table.meals, state === 'kitchen' ? 1 : 0, state === 'kitchen' ? 1150 : 0, state === 'kitchen' ? 190 : 40);
        send([table.bill], state === 'bill' ? 1 : 0, state === 'bill' ? 260 : 0);
        if (!moving) {
            for (const prop of [...table.guests, ...table.meals, table.bill]) Object.assign(prop, { at: prop.goal, wait: 0 });
            table.patch.material.color.copy(colours[state]);
            return;
        }
        const { x, z } = table.group.position;
        if (state === 'kitchen') fly(slip, paper, [1, 1, 1], [x, 0.95, z], KITCHEN, 1000);
        if (state === 'free' && was === 'bill') {
            for (let i = 0; i < 6; i++) fly(rod, gold, [0.07, 0.022, 0.07], [x, 0.85, z], [COUNTER[0] + (i - 2.5) * 0.12, COUNTER[1], COUNTER[2]], 900, i * 80);
        }
    };
    for (const table of tables) show(table, table.button.dataset.state, false);

    const steam = Array.from({ length: 9 }, (_, i) => ({
        puff: place(scene, glow, light(0xffffff, 0), [0.2, 0.2, 0.2], KITCHEN), start: i / 9, side: (i * 5 % 9 / 8 - 0.5) * 0.9,
    }));

    /** Moves one prop on by `ms`; true while it is still on its way. */
    const step = (prop, ms) => {
        const { object, home, goal, from, drop = 0 } = prop;
        if (prop.wait > 0) prop.wait -= ms;
        else if (prop.at !== goal) prop.at = goal ? Math.min(1, prop.at + ms / prop.ms) : Math.max(0, prop.at - ms / 260);
        const { at } = prop;
        object.visible = at > 0;
        if (from && goal) {
            // Carried from the kitchen in an arc.
            const k = glide(at);
            const [x, y, z] = from;
            const { x: gx, z: gz } = object.parent.position;
            object.position.set(mix(x - gx, home.x, k), mix(y, home.y, k) + Math.sin(Math.PI * k) * 0.9, mix(z - gz, home.z, k));
            object.scale.setScalar(prop.size * clamp(at * 6, 0.01, 1));
        } else {
            object.position.copy(home);
            object.position.y += drop * (1 - settle(at));
            object.scale.setScalar(prop.size * Math.max(0.01, goal ? spring(at) : at));
        }
        return at !== goal;
    };

    // ---------- Camera: from straight above, like the plan, down into the room as the page scrolls ----------
    const target = new THREE.Vector3(0, 0.35, 0);
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const ahead = new THREE.Vector3();
    const corner = new THREE.Vector3();
    const corners = [-3.35, 3.35].flatMap((x) => [-3.35, 3.35].flatMap((z) => [-0.15, z < 0 ? 1.5 : 1.1].map((y) => [x, y, z])));
    const view = { down: 0, turn: 0, drag: 0, spin: 0 };
    let width = 1;
    let height = 1;
    const aim = (time) => {
        const slope = mix(1.5, 0.74, glide(view.down));
        const turn = mix(0, -0.32, glide(view.down)) + view.turn + view.drag + (1 - dark) * 0.5 + Math.sin(time / 5200) * 0.13 * view.down;
        ahead.set(-Math.sin(turn) * Math.cos(slope), -Math.sin(slope), -Math.cos(turn) * Math.cos(slope));
        right.set(Math.cos(turn), 0, -Math.sin(turn));
        up.copy(right).cross(ahead);
        // The nearest place from which every corner of the room is in view.
        const tall = Math.tan(camera.fov * Math.PI / 360) * 0.97;
        const wide = tall * camera.aspect;
        let far = 0;
        for (const spot of corners) {
            corner.set(...spot).sub(target);
            far = Math.max(far, Math.abs(corner.dot(right)) / wide - corner.dot(ahead), Math.abs(corner.dot(up)) / tall - corner.dot(ahead));
        }
        camera.position.copy(target).addScaledVector(ahead, -far);
        camera.up.copy(up);
        camera.lookAt(target);
        camera.updateMatrixWorld();
    };

    // ---------- Drawing ----------
    const label = new THREE.Vector3();
    let hovered = null;
    let dragging = false;
    let last = 0;
    let shadows = 3;
    // The first pictures are drawn unseen, to learn the usual time between two of them.
    const TRIAL = 24;
    const paces = [];
    const pace = () => paces.slice(3).sort((a, b) => a - b)[Math.floor((paces.length - 3) / 2)];
    let passed;
    let failed;
    const trial = new Promise((resolve, reject) => { passed = resolve; failed = reject; });
    const draw = (time) => {
        const ms = Math.min(50, time - last || 16);
        if (last && paces.length < TRIAL) {
            paces.push(time - last);
            // Without a graphics chip the flat plan is better; a slow one gets fewer pixels.
            if ((paces.length === 5 && pace() > 250) || (paces.length === 10 && pace() > 100)) {
                leave();
                failed(new Error('Drawing is too slow here.'));
                return;
            }
            if (paces.length === TRIAL) {
                if (pace() > 26 && ratio > 1) {
                    ratio = 1;
                    renderer.setPixelRatio(ratio);
                    renderer.setSize(width, height, false);
                }
                passed();
            }
        }
        last = time;
        const ease = 1 - Math.exp(-ms / 140);

        const { top, bottom, height: size } = root.getBoundingClientRect();
        const seen = clamp((innerHeight * 0.94 - top) / (innerHeight * 0.3 + size * 0.45), 0, 1);
        view.down = mix(view.down, seen, ease);
        view.turn = mix(view.turn, clamp((innerHeight - bottom) / innerHeight, 0, 1) * 0.5, ease);
        if (!dragging) {
            view.drag = clamp(view.drag + view.spin * ms, -1.1, 1.1);
            view.spin *= Math.exp(-ms / 260);
        }
        shine(ease);
        aim(time);

        let moving = false;
        for (const prop of props) moving = step(prop, ms) || moving;
        for (let i = flights.length - 1; i >= 0; i--) {
            const flight = flights[i];
            if (flight.wait > 0) { flight.wait -= ms; continue; }
            flight.at += ms / flight.ms;
            if (flight.at >= 1) { scene.remove(flight.object); flights.splice(i, 1); continue; }
            const k = glide(flight.at);
            flight.object.visible = true;
            flight.object.position.set(mix(flight.from[0], flight.to[0], k), mix(flight.from[1], flight.to[1], k) + Math.sin(Math.PI * k) * 1.1, mix(flight.from[2], flight.to[2], k));
            flight.object.rotation.set(flight.at * 5, flight.at * 7, 0);
        }

        let cooking = 0;
        for (const table of tables) {
            if (table.state === 'kitchen') cooking++;
            table.patch.material.color.lerp(colours[table.state], ease);
            const lift = table === hovered ? 0.1 : 0;
            if (Math.abs(table.lift - lift) > 0.001) moving = true;
            table.lift = mix(table.lift, lift, ease);
            table.group.position.y = 0.02 + table.lift;
            // People look around a little.
            table.guests.forEach((guest, i) => { guest.object.rotation.y = guest.turn + Math.sin(time / 900 + i * 2.1 + table.reach * 9) * 0.09; });
        }
        for (const { puff, start, side } of steam) {
            const rise = (time / 2600 + start) % 1;
            puff.position.set(KITCHEN[0] + side + Math.sin(rise * 5 + side * 9) * 0.06, KITCHEN[1] + rise * 0.95, KITCHEN[2] + 0.05);
            puff.scale.setScalar(0.12 + rise * 0.3);
            puff.quaternion.copy(camera.quaternion);
            puff.material.opacity = mix(puff.material.opacity, Math.min(cooking, 2) * 0.17 * Math.sin(Math.PI * rise), ease);
        }
        for (const { halo, beat } of bulbs) {
            halo.quaternion.copy(camera.quaternion);
            halo.material.opacity = (0.42 + Math.sin(time / 700 + beat) * 0.16) * dark;
        }

        if (moving) shadows = 2;
        if (shadows-- > 0) renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, camera);
        if (root.classList.contains('is-3d')) positionLabels();
    };

    // The animation loop sleeps off screen, but rotation still changes the room's width.
    const positionLabels = () => {
        for (const { button, group } of tables) {
            label.set(group.position.x, mix(0.8, 1.42, view.down) + group.position.y, group.position.z).project(camera);
            button.style.transform = `translate(-50%, -50%) translate(${((label.x + 1) / 2 * width).toFixed(1)}px, ${((1 - label.y) / 2 * height).toFixed(1)}px)`;
            button.style.zIndex = String(Math.round((1 - label.z) * 10000));
        }
    };

    const resize = () => {
        ({ clientWidth: width, clientHeight: height } = root);
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        if (root.classList.contains('is-3d')) positionLabels();
    };

    // ---------- A finger or mouse: sideways turns the room, a tap serves the table under it ----------
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const under = (event) => {
        if (!tap) return null;
        const area = canvas.getBoundingClientRect();
        pointer.set((event.clientX - area.left) / area.width * 2 - 1, 1 - (event.clientY - area.top) / area.height * 2);
        ray.setFromCamera(pointer, camera);
        const { origin, direction } = ray.ray;
        const far = (0.6 - origin.y) / direction.y;
        const [x, z] = [origin.x + direction.x * far, origin.z + direction.z * far];
        const away = (table) => Math.hypot(table.group.position.x - x, table.group.position.z - z) - table.reach;
        const nearest = tables.reduce((best, table) => (away(table) < away(best) ? table : best));
        return away(nearest) < 0 ? nearest : null;
    };
    let down = null;
    canvas.addEventListener('pointerdown', (event) => {
        if (event.isPrimary) down = { x: event.clientX, from: event.clientX, y: event.clientY, time: event.timeStamp };
    });
    canvas.addEventListener('pointermove', (event) => {
        if (!event.isPrimary) return;
        if (!down) {
            hovered = event.pointerType === 'mouse' ? under(event) : null;
            canvas.style.cursor = hovered ? 'pointer' : 'grab';
            return;
        }
        if (!dragging && Math.abs(event.clientX - down.from) > 6) {
            dragging = true;
            hovered = null;
            canvas.setPointerCapture(event.pointerId);
            canvas.style.cursor = 'grabbing';
        }
        if (!dragging) return;
        const turn = (down.x - event.clientX) / width * 2.2;
        view.drag = clamp(view.drag + turn, -1.1, 1.1);
        view.spin = turn / Math.max(8, event.timeStamp - down.time);
        Object.assign(down, { x: event.clientX, time: event.timeStamp });
    });
    canvas.addEventListener('pointerup', (event) => {
        const tapped = down && !dragging && Math.hypot(event.clientX - down.from, event.clientY - down.y) < 6;
        down = null;
        dragging = false;
        if (tapped) under(event)?.button.click();
    });
    canvas.addEventListener('pointercancel', () => { down = null; dragging = false; });
    canvas.addEventListener('pointerleave', () => { hovered = null; });
    const buttonEvents = new AbortController();
    const options = { signal: buttonEvents.signal };
    for (const table of tables) {
        table.button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') hovered = table; }, options);
        table.button.addEventListener('pointerleave', () => { hovered = null; }, options);
        table.button.addEventListener('focus', () => { if (table.button.matches(':focus-visible')) hovered = table; }, options);
        table.button.addEventListener('blur', () => { hovered = null; }, options);
    }

    // ---------- On the page: only drawn while it can be seen ----------
    root.prepend(canvas);
    const sizing = new ResizeObserver(resize);
    sizing.observe(root);
    resize();
    const watch = new IntersectionObserver((entries) => {
        last = 0;
        renderer.setAnimationLoop(entries.at(-1).isIntersecting ? draw : null);
    });
    // The flat plan instead: too slow, too late, or the device took the drawing away.
    function leave() {
        buttonEvents.abort();
        watch.disconnect();
        sizing.disconnect();
        renderer.setAnimationLoop(null);
        renderer.dispose();
        root.classList.remove('is-3d');
        root.classList.add('flat');
        canvas.remove();
        for (const button of buttons) button.style.transform = button.style.zIndex = '';
    }
    canvas.addEventListener('webglcontextlost', () => {
        const revealed = root.classList.contains('is-3d');
        const error = new Error('The drawing was taken away.');
        leave();
        if (revealed) onLost(error);
        else failed(error);
    }, { once: true, signal: buttonEvents.signal });
    renderer.setAnimationLoop(draw);
    await trial;
    watch.observe(root);

    return {
        show: (button) => show(tables.find((table) => table.button === button), button.dataset.state),
        dusk: (amount) => { night = amount; },
        reveal: () => {
            positionLabels();
            root.classList.remove('flat');
            root.classList.add('is-3d');
        },
        leave,
    };
}
