// Looks at finished pages the way visitors will: eight screen sizes, scrolled from top to bottom, plus reduced motion.
//   node check.mjs <folder or URL> [--out shots] [--page index.html,about.html | --page all] [--sizes 1440x900,390x844]
// The first page gets pictures at every size, the others at 1440x900 and 390x844. All are measured at every size.
// A folder is served locally for the run (modules and 3D do not load from file://). Needs Node 22+ and Chrome or Edge.
// Prints problems and saves pictures. Exit code 1 when something must be fixed.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const args = process.argv.slice(2);
const option = (name, fallback) => {
    const at = args.indexOf(`--${name}`);
    return at < 0 ? fallback : args.splice(at, 2)[1];
};
const out = resolve(option('out', 'shots'));
let pages = option('page', 'index.html').split(',');
const sizes = option('sizes', '1920x1080,1440x900,1280x720,820x1180,390x844,360x740,320x640,844x390')
    .split(',')
    .map((size) => size.split('x').map(Number));
const where = args[0];
if (!where) {
    console.error('Usage: node check.mjs <folder or URL> [--out shots] [--page index.html] [--sizes 1440x900,390x844]');
    process.exit(2);
}

const browsers = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
];
const browser = browsers.find((path) => path && existsSync(path));
if (!browser) {
    console.error('No Chrome or Edge found. Set CHROME to its path.');
    process.exit(2);
}

const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.woff2': 'font/woff2',
    '.glb': 'model/gltf-binary',
};
let url = where;
let server;
if (!/^https?:/.test(where)) {
    const root = resolve(where);
    if (pages[0] === 'all') pages = ['index.html', ...readdirSync(root).filter((file) => file.endsWith('.html') && file !== 'index.html')];
    server = createServer((request, response) => {
        const file = resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://x').pathname));
        if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) return response.writeHead(404).end();
        response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
    });
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    url = `http://127.0.0.1:${server.address().port}/`;
}
const addresses = server ? pages.map((page) => url + page) : [url];
const home = new URL(url).origin;

const profile = mkdtempSync(join(tmpdir(), 'check-'));
const chrome = spawn(
    browser,
    [
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        '--no-first-run',
        '--hide-scrollbars',
        '--mute-audio',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
);
const address = await new Promise((done, fail) => {
    let said = '';
    chrome.stderr.on('data', (data) => {
        said += data;
        const found = said.match(/ws:\/\/\S+/);
        if (found) done(found[0]);
    });
    chrome.on('exit', () => fail(new Error(`The browser closed.\n${said}`)));
});
const socket = new WebSocket(address);
await new Promise((done) => socket.addEventListener('open', done, { once: true }));
const waiting = new Map();
const listeners = new Set();
let id = 0;
socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) {
        for (const listen of listeners) listen(message);
        return;
    }
    const { done, fail } = waiting.get(message.id);
    waiting.delete(message.id);
    message.error ? fail(new Error(message.error.message)) : done(message.result);
});
const send = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
        waiting.set(++id, { done, fail });
        socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// What a visitor would notice, measured in the page.
const inspect = () => {
    const wide = document.documentElement.clientWidth;
    const clipped = (element) => {
        for (let up = element.parentElement; up && up !== document.body; up = up.parentElement)
            if (getComputedStyle(up).overflowX !== 'visible') return true;
        return false;
    };
    const name = (element) =>
        `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${element.classList.length ? `.${[...element.classList].join('.')}` : ''}`;
    const visible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && element.getClientRects().length > 0;
    const out = [...document.querySelectorAll('body *')].filter(
        (element) => visible(element) && element.getBoundingClientRect().right > wide + 1 && !clipped(element),
    );
    const small = [...document.querySelectorAll('header a, header button, form button, .button, .b, .chips label')].filter(
        (element) => visible(element) && Math.round(element.getBoundingClientRect().height) < (wide <= 900 ? 44 : 32),
    );
    // A colour variable that was renamed in one place only leaves a part without its colour.
    const used = new Set();
    const set = new Set([...document.querySelectorAll('[style]')].flatMap((element) => [...element.style]));
    const applies = ({ selectorText }) => {
        if (!selectorText) return true;
        try {
            return !!document.querySelector(selectorText.replace(/::[\w-]+|:(hover|active|focus-visible|focus)\b/g, ''));
        } catch {
            return true;
        }
    };
    const read = (rules) => {
        for (const rule of rules) {
            for (const property of rule.style ?? []) if (property.startsWith('--')) set.add(property);
            if (rule.style && applies(rule)) for (const [, variable] of rule.style.cssText.matchAll(/var\((--[\w-]+)\)/g)) used.add(variable);
            if (rule.cssRules) read(rule.cssRules);
        }
    };
    for (const sheet of document.styleSheets)
        try {
            read(sheet.cssRules);
        } catch {}
    return {
        unset: [...used].filter((variable) => !set.has(variable)),
        overflow: document.documentElement.scrollWidth > wide + 1 ? [...new Set(out.map(name))].slice(0, 5) : null,
        small: [...new Set(small.map((element) => `${name(element)} ${Math.round(element.getBoundingClientRect().height)}px`))].slice(0, 5),
        // Words that stick out of the bar or the pill they belong to.
        squeezed: [...document.querySelectorAll('header, header .row, header nav')]
            .filter((element) => visible(element) && element.scrollWidth > element.clientWidth + 2)
            .map((element) => `the navigation (${[...element.querySelectorAll('a, button')].filter(visible).map((link) => `"${link.textContent.trim()}"`).join(' ')}) by ${element.scrollWidth - element.clientWidth}px`)
            .slice(0, 1),
        noAlt: [...document.images].filter((image) => !image.hasAttribute('alt')).length,
        broken: [...document.images].filter((image) => image.getAttribute('src') && image.complete && !image.naturalWidth).map((image) => image.src),
        titles: document.querySelectorAll('h1').length,
        lang: document.documentElement.lang,
        height: document.documentElement.scrollHeight,
    };
};

// Text that disappears into its background, for what is on screen now. Text over pictures is left to the eye.
const unreadable = () => {
    const rgb = (colour) => {
        const found = colour.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/);
        return found && [+found[1], +found[2], +found[3], +(found[4] ?? 1)];
    };
    const light = ([r, g, b]) =>
        [r, g, b]
            .map((part) => ((part /= 255) <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4))
            .reduce((sum, part, at) => sum + part * [0.2126, 0.7152, 0.0722][at], 0);
    const found = [],
        texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node; (node = texts.nextNode());) {
        const element = node.parentElement;
        if (!node.data.trim() || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const box = range.getClientRects()[0];
        if (!box?.width || box.top < 0 || box.bottom > innerHeight) continue;
        const stack = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        if (stack[0] !== element) continue;
        const colour = rgb(getComputedStyle(element).color);
        for (const layer of stack) {
            const style = getComputedStyle(layer),
                ground = rgb(style.backgroundColor);
            if (
                /^(IMG|CANVAS|VIDEO|svg)$/i.test(layer.tagName) ||
                style.backgroundImage !== 'none' ||
                !ground ||
                (ground[3] > 0 && ground[3] < 1) ||
                !colour
            )
                break;
            if (!ground[3]) continue;
            const [high, low] = [light(colour), light(ground)].sort((a, b) => b - a),
                ratio = (high + 0.05) / (low + 0.05);
            if (ratio < 3) found.push(`"${node.data.trim().slice(0, 40)}" ${ratio.toFixed(1)}:1`);
            break;
        }
    }
    return found;
};

const problems = new Set();
mkdirSync(out, { recursive: true });
const loads = [];
const visit = async (url, [width, height], still) => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const run = async (source) => (await call('Runtime.evaluate', { expression: source, returnByValue: true, awaitPromise: true })).result.value;
    const first = url === addresses[0],
        pictures = first || ['1440x900', '390x844'].includes(`${width}x${height}`);
    const page = first ? '' : `${new URL(url).pathname.split('/').pop().replace('.html', '')}-`;
    const name = `${page}${width}x${height}${still ? '-still' : ''}`;
    let bytes = 0;
    const listen = ({ method, params, sessionId: from }) => {
        if (from !== sessionId) return;
        if (method === 'Runtime.exceptionThrown')
            problems.add(`script error: ${params.exceptionDetails.exception?.description?.split('\n')[0] ?? params.exceptionDetails.text}`);
        if (method === 'Runtime.consoleAPICalled' && params.type === 'error')
            problems.add(
                `console error: ${params.args
                    .map((arg) => arg.value ?? arg.description)
                    .join(' ')
                    .slice(0, 200)}`,
            );
        if (method === 'Network.requestWillBeSent' && /^https?:/.test(params.request.url) && new URL(params.request.url).origin !== home)
            problems.add(`loads from another site: ${params.request.url.slice(0, 120)}`);
        if (method === 'Network.loadingFinished') bytes += params.encodedDataLength;
        if (method === 'Network.responseReceived' && params.response.status >= 400 && !params.response.url.endsWith('/favicon.ico'))
            problems.add(`${params.response.status}: ${params.response.url}`);
    };
    listeners.add(listen);
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map((method) => call(method)));
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 900 });
    if (width <= 900) await call('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (still) await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await call('Page.navigate', { url });
    await sleep(pictures ? 2600 : 1400);
    const seen = await run(`(${inspect})()`);
    if (width === 390)
        loads.push(
            `${page || 'first page-'}390: ${Math.round(bytes / 1e3)} KB before scrolling, first content after ${await run("Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0)")} ms on this computer`,
        );
    if (width === 390 && bytes > 2e6) problems.add(`${name}: ${(bytes / 1e6).toFixed(1)} MB before scrolling, too heavy for a phone`);
    const shoot = async (label) => {
        const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: 78 });
        writeFileSync(join(out, `${name}-${label}.jpg`), Buffer.from(data, 'base64'));
    };
    const steps = Math.min(14, Math.ceil((seen.height - height) / (height * 0.85)) + 1);
    for (let step = 0; step < steps; step++) {
        await run(`scrollTo({ top: ${Math.round((step * (seen.height - height)) / Math.max(1, steps - 1))}, behavior: 'instant' })`);
        await sleep(still ? 200 : pictures ? 1100 : 350);
        for (const text of await run(`(${unreadable})()`)) problems.add(`${page || 'first page-'}${width}: hard to read, ${text}`);
        if (pictures) await shoot(String(step + 1).padStart(2, '0'));
    }
    const after = await run(`(${inspect})()`);
    // A size that is only measured still gets a picture when something is wrong there.
    if (!pictures && [seen, after].some(({ overflow, squeezed }) => squeezed.length || overflow)) {
        await run("scrollTo({ top: 0, behavior: 'instant' })");
        await sleep(300);
        await shoot('problem');
    }
    for (const { unset, overflow, squeezed, small, noAlt, broken, titles, lang } of [seen, after]) {
        if (squeezed.length) problems.add(`${name}: the words do not fit in ${squeezed[0]}. Shorten nav.* or button.book in "text", take fewer pages, or choose another navigation`);
        if (overflow) problems.add(`${name}: the page scrolls sideways (${overflow.join(', ') || 'unknown element'})`);
        for (const item of small) problems.add(`${name}: hard to press, ${item}`);
        for (const variable of unset) problems.add(`CSS uses ${variable}, but nothing sets it`);
        if (noAlt) problems.add(`${noAlt} image(s) without alt`);
        for (const image of broken) problems.add(`broken image: ${image}`);
        if (titles !== 1) problems.add(`${titles} h1 headings, there should be one`);
        if (!lang) problems.add('no lang on <html>');
    }
    if (still && (await run(`document.getAnimations().some((animation) => animation.playState === 'running')`)))
        problems.add('something still moves with reduced motion');
    console.log(`${name}: ${pictures ? `${steps} pictures` : 'measured'}, page ${seen.height}px high`);
    listeners.delete(listen);
    await send('Target.closeTarget', { targetId });
};
try {
    // Four windows at a time: quick, without starving the 3D scene of a normal laptop.
    const visits = addresses.flatMap((address) => [...sizes.map((size) => [address, size, false]), [address, sizes[0], true]]);
    await Promise.all(
        Array.from({ length: 4 }, async () => {
            while (visits.length) await visit(...visits.shift());
        }),
    );
} finally {
    await send('Browser.close').catch(() => {});
    server?.close();
    await sleep(400);
    try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {}
}
console.log(loads.join('\n'));
console.log(problems.size ? `\n${problems.size} to fix:\n- ${[...problems].join('\n- ')}` : '\nNo problems found. Now look at the pictures.');
console.log(`Pictures: ${out}`);
process.exit(problems.size ? 1 : 0);
