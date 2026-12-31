// Tests the skill itself. Run it after every change in assets/styles or scripts.
//   node test.mjs              builds every sample business in every ready-made set, in English and Khmer (a few seconds)
//   node test.mjs --browser    also opens pages of each business in Chrome at eight screen sizes (about three minutes)
//   node test.mjs --look steps=4,trade=gym,tone=ocean    only builds that one site, checks it in Chrome and keeps the pictures
//   node test.mjs --same gym   only lists the sentences this business has word for word in common with another one
// Exit code 1 when something is wrong.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHOICES, COUNT, FONTS, SETS, TRADES, content, css, faces, markup, picture } from './styles.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'website-skill-'));
const problems = [];
const wrong = (where, what) => problems.push(`${where}: ${what}`);
const flag = (name) => (process.argv.includes(name) ? (process.argv[process.argv.indexOf(name) + 1] ?? '') : null);

if (flag('--same') !== null) {
    const mine = flag('--same');
    if (!TRADES.includes(mine)) {
        console.log(`--same is one of: ${TRADES.join(', ')}`);
        process.exit(1);
    }
    const text = content(mine).text;
    for (const [key, { en }] of Object.entries(text)) {
        const twins = TRADES.filter((trade) => trade !== mine && content(trade).text?.[key]?.en === en);
        if (twins.length) console.log(`${key} = "${en}"  (${twins.join(', ')})`);
    }
    process.exit(0);
}

const run = (script, ...args) =>
    new Promise((resolve) => {
        const child = spawn(process.execPath, [join(here, script), ...args]);
        let text = '';
        for (const stream of [child.stdout, child.stderr]) stream.on('data', (part) => (text += part));
        child.on('close', (code) => resolve({ code, text }));
    });
if (flag('--look') !== null) {
    const asked = Object.fromEntries(flag('--look').split(',').map((part) => part.split('='))), { trade = 'service', ...rest } = asked;
    const folder = join(process.cwd(), 'look'), set = Object.keys(SETS).find((name) => SETS[name].trade === trade) ?? 'service';
    if (existsSync(folder)) {
        console.log(`${folder} is already there. Move it away, or run this in another folder.`);
        process.exit(1);
    }
    const made = await run('make-site.mjs', 'new', folder, '--trade', trade, '--set', set, '--pages', '3', '--langs', 'en,km', ...Object.entries(rest).flatMap(([key, value]) => [`--${key}`, value ?? '']));
    if (made.code) console.log(made.text.trim());
    else {
        const { text } = await run('check.mjs', join(folder, 'dist'), '--out', join(folder, 'shots'), '--page', 'index.html,index-km.html,products.html');
        console.log(`${text.trim()}\nThe pictures are in ${join(folder, 'shots')}. Delete ${folder} when you are done.`);
    }
    process.exit(made.code);
}
/** Runs the jobs a few at a time, so a small computer keeps up. */
async function queue(jobs, most) {
    const waiting = [...jobs];
    await Promise.all(Array.from({ length: most }, async () => { while (waiting.length) await waiting.shift()(); }));
}

/* 1. The samples: every sentence and name in both languages, every picture there, every id known. */
const { sections, PAGE, DRAWINGS } = markup();
function sentences(trade) {
    const used = new Map();
    const data = content(trade);
    const note = (key, own) => (used.set(key, own), '');
    for (const pages of [['home', 'products', 'about', 'photos', 'contact'], ['home', 'menu', 'steps', 'gallery', 'hours']]) sections({ lang: 'en', data, src: String, note, sample: data.text, pages });
    return used;
}
const known = sentences('restaurant');
for (const trade of TRADES) {
    const data = content(trade), ids = new Set(data.products.map(({ id }) => id));
    for (const [key, value] of Object.entries(data.text ?? {})) {
        if (!known.has(key) && !['button.call', 'button.map', 'button.order'].includes(key)) wrong(trade, `text "${key}" is not used by any style`);
        if (!value.en || !value.km) wrong(trade, `text "${key}" misses a language`);
    }
    // Without words of its own a business shows those of the restaurant. That is fine for "Contact", not for these.
    if (!['restaurant', 'cafe'].includes(trade))
        for (const [key, { en }] of sentences(trade))
            if (/\b(food|dish|dishes|cook\w*|eat|eaten|kitchen|menu|soup|curry|coffee|rice|dinner|lunch|table|tables|seats?|restaurant|chairs)\b/i.test(en) && !['button.menu', 'label.open-menu'].includes(key) && !(data.text ?? {})[key])
                wrong(trade, `"${key}" still has the restaurant's words: "${en}"`);
    (function walk(value, path) {
        if (!value || typeof value !== 'object') return;
        if ('en' in value !== 'km' in value) wrong(trade, `${path} misses a language`);
        for (const [key, item] of Object.entries(value)) {
            if (typeof item === 'string' && item.startsWith('sample/') && !existsSync(picture(item))) wrong(trade, `${path}.${key}: no picture ${item}`);
            if (typeof item === 'string' && item.startsWith('draw:') && !DRAWINGS[item.split(':')[1]]) wrong(trade, `${path}.${key}: no drawing ${item}`);
            walk(item, `${path}.${key}`);
        }
    })(data, 'content');
    for (const key of Object.keys(content().photos)) if (!data.photos[key]) wrong(trade, `photos.${key} is missing`);
    for (const id of [...data.homeMenu, ...data.bill.map(([id]) => id)]) if (!ids.has(id)) wrong(trade, `unknown product "${id}"`);
    for (const product of data.products) if (!data.kinds[product.kind]) wrong(trade, `${product.id} has no kind ${product.kind}`);
}

/* 2. The styles: each number has CSS or shared classes, and the preview rules stay out of finished sites. */
if (/data-mode="all"|\.tag\b/.test(css())) wrong('css', 'a rule for the preview is outside 15-preview-only.css');
for (const [name, { trade, choices }] of Object.entries(SETS)) {
    if (!TRADES.includes(trade)) wrong(name, `unknown business "${trade}"`);
    for (const [group, most] of Object.entries(COUNT)) if (!(choices[group] >= 1 && choices[group] <= most)) wrong(name, `${group} ${choices[group]} does not exist`);
}
for (const key of ['look', 'corner', 'tone', 'font'])
    for (const value of Object.keys(CHOICES[key].values)) if (!(key === 'corner' && value === 'round') && !css().includes(`[data-${key}="${value}"]`)) wrong('choices.json', `${key} "${value}" has no rule in css/`);
for (const [name, families] of Object.entries(FONTS)) {
    if (!CHOICES.font.values[name]) wrong('choices.json', `font "${name}" has families but no name`);
    for (const family of families) if (!faces([family]).length) wrong('choices.json', `font "${name}": "${family}" is not in fonts/fonts.css`);
}
for (const name of Object.keys(CHOICES.font.values)) if (!FONTS[name]) wrong('choices.json', `font "${name}" has no families`);
const styles = Object.values(COUNT).reduce((a, b) => a + b, 0) + 5;
for (const file of ['SKILL.md', 'README.md']) if (!readFileSync(join(here, '..', file), 'utf8').includes(`${styles} section styles`)) wrong(file, `should say "${styles} section styles"`);
// What the documents say, against what is there.
{
    const skill = readFileSync(join(here, '../SKILL.md'), 'utf8'), list = readFileSync(join(here, '../references/styles.md'), 'utf8');
    for (const [count, what] of [[Object.keys(FONTS).length, 'font sets'], [Object.keys(CHOICES.tone.values).length, 'colour sets'], [Object.keys(DRAWINGS).length, 'drawings']])
        if (!skill.includes(`${count} ${what}`)) wrong('SKILL.md', `should say "${count} ${what}"`);
    for (const trade of TRADES) if (!skill.includes(`\`${trade}\``)) wrong('SKILL.md', `the table under --trade does not name "${trade}"`);
    for (const name of [...Object.keys(CHOICES.tone.values), ...Object.keys(FONTS), ...Object.keys(DRAWINGS)]) if (!list.includes(`\`${name}\``)) wrong('references/styles.md', `does not name "${name}"`);
}
for (const group of Object.keys(COUNT)) if (!PAGE[group]) wrong('markup', `${group} is not in PAGE`);

/* 3. Finished sites: every business in every set. */
let pages = 0;
/** Looks through every page of a finished site. */
function audit(name, dist) {
    const files = readdirSync(dist).filter((file) => file.endsWith('.html'));
    for (const file of files) {
        const html = readFileSync(join(dist, file), 'utf8'), plain = html.replace(/<script[\s\S]*?<\/script>/g, '');
        pages++;
        for (const word of ['undefined', 'NaN', '[object', '${', '\u0001', '\u0002']) if (plain.includes(word)) wrong(`${name}/${file}`, `"${word}" in the page`);
        if ((html.match(/<h1/g) ?? []).length !== 1) wrong(`${name}/${file}`, 'needs exactly one h1');
        if (/<a class="b q" href="[^"]*#end"/.test(html)) wrong(`${name}/${file}`, 'the second button goes to the last part of the page');
        for (const [, , address] of html.matchAll(/(href|src)="([^"]*)"/g)) {
            if (/^(https?:|tel:|mailto:|#)/.test(address)) continue;
            const [path, part] = address.split('#'), target = join(dist, path || file);
            if (!existsSync(target)) wrong(`${name}/${file}`, `broken link ${address}`);
            else if (part && !readFileSync(target, 'utf8').includes(`id="${part}"`)) wrong(`${name}/${file}`, `no part ${address}`);
        }
    }
}
const sites = TRADES.flatMap((trade) => Object.keys(SETS).map((set) => ({ trade, set, name: `${trade}-${set}`, dist: join(work, `${trade}-${set}`, 'dist') })));
// And every number of every style at least once.
const most = Math.max(...Object.values(COUNT));
for (let turn = 1; turn <= most; turn++) {
    const args = Object.entries(COUNT).flatMap(([group, last]) => [`--${group}`, String(((turn - 1) % last) + 1)]), pick = (list) => list[turn % list.length];
    sites.push({ trade: pick(TRADES), set: 'pos', name: `styles-${turn}`, dist: join(work, `styles-${turn}`, 'dist'), args: [...args, '--font', pick(Object.keys(FONTS)), '--corner', pick(['round', 'sharp'])] });
}
// A mistake in the code itself: say where, once, instead of failing in every site.
for (const folder of ['../scripts', '../assets/styles', '../assets/styles/markup', '../assets/styles/preview'])
    for (const file of readdirSync(join(here, folder)).filter((name) => /\.m?js$/.test(name))) {
        const { status, stderr } = spawnSync(process.execPath, ['--check', join(here, folder, file)], { encoding: 'utf8' });
        if (status) {
            console.log(`The code of ${file} cannot be read:\n${stderr.split('\n').slice(0, 5).join('\n')}`);
            process.exit(1);
        }
    }
const preview = run('build-preview.mjs', join(work, 'preview.html'));
await queue(
    sites.map(({ trade, set, name, dist, args = [] }, index) => async () => {
        const { code, text } = await run('make-site.mjs', 'new', dirname(dist), '--trade', trade, '--set', set, '--pages', index % 3 || args.length ? '5' : '1', '--langs', 'en,km', ...args);
        if (code) return wrong(name, text.trim());
        audit(name, dist);
    }),
    4,
);
{
    // What "Copy my choices" writes must come back as the same choices.
    const folder = join(work, 'pasted');
    await run('make-site.mjs', 'new', folder, '--pages', '1', '--choices', 'Business: Any service · Look: Clean · Corners: Sharp · Colour: Plum · Font: Shop sign · Animation: Full\nNavigation: 5 · Hero: 4 · Hours, map: hide · Footer: 2');
    const { trade, choices } = JSON.parse(readFileSync(join(folder, 'site.json'), 'utf8')), got = [trade, choices.look, choices.corner, choices.tone, choices.font, choices.motion, choices.nav, choices.hero, choices.hours, choices.foot].join();
    if (got !== 'service,clean,sharp,plum,sign,full,5,4,false,2') wrong('--choices', `was read as ${got}`);
}
{
    const { code, text } = await preview;
    if (code) wrong('preview', text.trim());
}
/* Businesses that are not like the samples: no prices, prices in words, bookings by phone, nothing to list, no photos. */
const service = (site) => {
    site.products.forEach((product, index) => (index % 2 ? delete product.price : (product.price = { en: 'from $8', km: 'ចាប់ពី $8' })));
    site.business.book = 'tel';
};
const odd = {
    'no-prices-1': [['--set', 'clinic', '--pages', '3', '--product', '1', '--products', '1'], service],
    'no-prices-2': [['--set', 'cafe', '--pages', '3', '--product', '2', '--products', '2', '--features', '1'], service],
    'no-prices-3': [['--set', 'hotel', '--pages', '3', '--products', '3'], service],
    'one-kind': [['--set', 'clinic', '--pages', '3', '--products', '1'], (site) => (site.products = [{ ...site.products[0], kind: 1 }])],
    'no-products': [['--set', 'clinic', '--pages', 'home,about,contact', '--features', '1'], (site) => (site.products = [])],
    'no-product-pages': [['--set', 'service', '--pages', '3', '--product', '0'], () => {}],
    'other-numbers': [['--set', 'clinic', '--pages', '1'], (site) => {
        for (const key of ['step4.title', 'reason4.title', 'faq2.question']) site.text[key] = { en: '', km: '' };
        site.text['faq5.question'] = { en: 'A fifth question?', km: 'សំណួរទីប្រាំ?' };
        site.text['faq5.answer'] = { en: 'A fifth answer.', km: 'ចម្លើយទីប្រាំ។' };
        site.text['hero5.title'].en = 'Changed in English only';
        for (const key of Object.keys(site.photos)) site.photos[key] = 'draw:tooth';
    }],
    'no-pictures': [['--set', 'cafe', '--pages', '5'], (site) => {
        site.products.forEach((product, index) => (index % 2 ? delete product.photo : (product.photo = '')));
        for (const key of Object.keys(site.photos)) site.photos[key] = '';
        site.gallery.forEach((row) => (row.photo = ''));
    }],
    'almost-empty': [['--set', 'pos', '--pages', 'home,contact', '--features', '0', '--steps', '0', '--gallery', 'no', '--hours', 'no', '--faq', 'no'], (site) => (site.products = [])],
};
await queue(
    Object.entries(odd).map(([name, [args, change]]) => async () => {
        const folder = join(work, name), file = join(folder, 'site.json');
        await run('make-site.mjs', 'new', folder, '--langs', 'en,km', ...args);
        const site = JSON.parse(readFileSync(file, 'utf8'));
        change(site);
        writeFileSync(file, JSON.stringify(site));
        const { code, text } = await run('make-site.mjs', 'build', folder);
        if (code) return wrong(name, text.trim());
        audit(name, join(folder, 'dist'));
        const home = readFileSync(join(folder, 'dist', 'index.html'), 'utf8');
        if (name === 'no-pictures' && !/no picture is written for: .*place/.test(text)) wrong(name, 'does not say that pictures are missing');
        if (name === 'no-product-pages' && !text.startsWith('6 pages')) wrong(name, `should have 6 pages: ${text.split('\n')[0]}`);
        if (name === 'other-numbers') {
            if (!home.includes('A fifth answer.') || (home.match(/<summary>/g) ?? []).length !== 4 + 3) wrong(name, 'the questions or steps are not as written');
            if (!/one language only[^\n]*hero5\.title/.test(text)) wrong(name, 'the forgotten Khmer sentence is not named');
            if (!home.includes('img/tooth-')) wrong(name, 'no drawing on the page');
        }
        if (site.business.book === 'tel' && !/home page: [^·]* → tel:/.test(text)) wrong(name, 'the main button does not call');
    }),
    3,
);
console.log(`${TRADES.length} businesses, ${Object.keys(SETS).length} sets, ${styles} section styles, ${sites.length + Object.keys(odd).length} sites, ${pages} pages.`);

/* 4. In a real browser. */
if (process.argv.includes('--browser') && !problems.length)
    await queue(
        TRADES.map((trade) => async () => {
            const set = Object.keys(SETS).find((name) => SETS[name].trade === trade) ?? 'clinic', dist = join(work, `${trade}-test`, 'dist');
            await run('make-site.mjs', 'new', dirname(dist), '--trade', trade, '--set', set, '--pages', '5', '--langs', 'en,km');
            const product = readdirSync(dist).find((file) => !/^(index|products|about|photos|contact)(-km)?\.html$/.test(file) && file.endsWith('-km.html'));
            const { code, text } = await run('check.mjs', dist, '--out', join(work, `${trade}-shots`), '--page', ['index-km.html', 'products.html', product, 'about-km.html', 'contact.html'].join(','));
            console.log(`${trade} in Chrome: ${code ? 'problems' : 'fine'}`);
            if (code) wrong(`${trade} in Chrome`, text.trim());
        }),
        2,
    );

rmSync(work, { recursive: true, force: true });
if (problems.length) {
    console.log(`\n${problems.length} problems:\n- ${problems.slice(0, 40).join('\n- ')}`);
    process.exit(1);
}
console.log('Everything is fine.');
