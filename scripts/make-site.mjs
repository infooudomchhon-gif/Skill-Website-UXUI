// Turns a choice of styles into a finished website: plain HTML pages, CSS, JavaScript, fonts and pictures. Needs Node 18+.
//   node make-site.mjs new <folder> [--pages 1|3|5|home,products,about,photos,contact] [--langs en,km]
//                                   [--set <name in sets.json>] [--trade <file in trades/>] [--choices "<text copied from the preview>"]
//                                   [--look clean] [--corner sharp] [--tone teal] [--font modern] [--motion calm] [--hero 5] [--foot 2] ...
//   node make-site.mjs build <folder> [--force]
// "new" writes <folder>/site.json (every fact, sentence and picture of the site) and builds it. Edit site.json, then "build" again.
// The site is in <folder>/dist. "build" stops when pages in dist were changed by hand, unless --force.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { CHOICES, COUNT, FONTS, SETS, STYLES, TRADES, content, css, faces, markup, picture, read, tone as toneOf } from './styles.mjs';

const stop = (text) => {
    console.error(text);
    process.exit(1);
};
const [command, where, ...rest] = process.argv.slice(2);
if (!['new', 'build'].includes(command) || !where)
    stop(
        readFileSync(new URL(import.meta.url), 'utf8')
            .split('\n')
            .slice(1, 8)
            .map((line) => line.slice(3))
            .join('\n'),
    );
const flags = {};
for (let i = 0; i < rest.length; i++)
    if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true;
const folder = resolve(where),
    file = join(folder, 'site.json');

const NAMED = Object.fromEntries(Object.entries(CHOICES).map(([key, { values }]) => [key, Object.keys(values)]));
const SHOWN = ['menu', 'gallery', 'hours', 'faq'];
const PAGES = { 1: ['home'], 3: ['home', 'products', 'contact'], 5: ['home', 'products', 'about', 'photos', 'contact'] };

/** Reads the text of the preview's "Copy my choices" button. */
function pasted(text) {
    const names = {
        business: 'trade',
        look: 'look',
        corners: 'corner',
        colour: 'tone',
        font: 'font',
        animation: 'motion',
        navigation: 'nav',
        hero: 'hero',
        features: 'features',
        steps: 'steps',
        menu: 'menu',
        photos: 'gallery',
        'hours, map': 'hours',
        questions: 'faq',
        products: 'products',
        'one product': 'product',
        'about us': 'about',
        contact: 'contact',
        footer: 'foot',
    };
    // The preview writes names such as "Shop sign" and "Any service"; site.json holds their short forms.
    const plain = (word) =>
        word
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    const short = { trade: Object.fromEntries(TRADES.map((trade) => [plain(content(trade).tradeName[0]), trade])) };
    for (const [key, { values }] of Object.entries(CHOICES)) short[key] = Object.fromEntries(Object.entries(values).map(([value, [english]]) => [plain(english), value]));
    const out = {};
    for (const part of String(text).split(/[·\n]/)) {
        const [name, value] = part.split(':').map(plain),
            key = names[name];
        if (key && value)
            out[key] = short[key]?.[value] ?? (value === 'show' ? true : value === 'hide' ? false : /^\d$/.test(value) ? +value : value);
    }
    return out;
}
function check(choices) {
    choices.corner ??= 'round';
    for (const [key, list] of Object.entries(NAMED))
        if (!list.includes(choices[key]) && !(key === 'tone' && choices.tone?.brand))
            stop(
                `choices.${key} is "${choices[key]}". Use one of: ${list.join(', ')}${key === 'tone' ? ', or your own { brand, deep, accent, tint }' : ''}`,
            );
    for (const [key, most] of Object.entries(COUNT))
        if (!Number.isInteger(choices[key]) || choices[key] > most || choices[key] < (['features', 'steps', 'product'].includes(key) ? 0 : 1))
            stop(`choices.${key} is "${choices[key]}". Use a number from 1 to ${most}.`);
}

const save = (site) =>
    writeFileSync(
        file,
        // One line per sentence, { "en": …, "km": … }, so the file stays short enough to read.
        JSON.stringify(site, null, 2)
            .replace(/\[\s+(-?\d+(?:,\s+-?\d+)*)\s+\]/g, (all, list) => `[${list.replace(/\s+/g, ' ')}]`)
            .replace(/\{\n\s+("[a-z]{2}": "(?:[^"\\]|\\.)*"(?:,\n\s+"[a-z]{2}": "(?:[^"\\]|\\.)*")*)\n\s+\}/g, (all, list) => `{ ${list.replace(/",\n\s+"/g, '", "')} }`) + '\n',
    );

if (command === 'new') {
    if (existsSync(file)) stop(`${file} is already there. Edit it and run: node make-site.mjs build "${folder}"`);
    if (flags.set && !SETS[flags.set]) stop(`--set is one of: ${Object.keys(SETS).join(', ')}`);
    const set = SETS[flags.set ?? 'pos'],
        { trade: named, ...picked } = pasted(flags.choices ?? ''),
        trade = flags.trade ?? named ?? set.trade;
    if (!TRADES.includes(trade)) stop(`--trade is one of: ${TRADES.join(', ')}. For another business take service (work, visits, lessons) or shop (things to sell).`);
    const choices = { ...set.choices, menu: true, gallery: true, hours: true, faq: true, ...picked };
    for (const key of [...Object.keys(NAMED), ...Object.keys(COUNT), ...SHOWN])
        if (key in flags) choices[key] = SHOWN.includes(key) ? flags[key] !== 'no' : COUNT[key] ? +flags[key] : flags[key];
    const pages =
        PAGES[flags.pages ?? 5] ??
        String(flags.pages)
            .split(',')
            .map((page) => page.trim());
    const wrong = pages.filter((page) => !PAGES[5].includes(page));
    if (wrong.length || !pages.includes('home')) stop(`--pages is 1, 3, 5 or a list with home and any of: ${PAGES[5].slice(1).join(', ')}`);
    if (pages.includes('photos')) choices.gallery = false;
    check(choices);
    const langs = String(flags.langs ?? 'en')
        .split(',')
        .map((lang) => lang.trim());
    const slim = (value) =>
        Array.isArray(value)
            ? value.map(slim)
            : value && typeof value === 'object'
              ? 'en' in value && 'km' in value
                  ? Object.fromEntries(langs.map((lang) => [lang, value[lang] ?? value.en]))
                  : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, slim(item)]))
              : value;
    const sample = content(trade),
        site = { trade, choices, pages, langs, url: '', ...slim(sample), text: {} };
    delete site.tradeName;
    if (!langs.includes('en'))
        site.products.forEach((product, index) => {
            product.slug = sample.products[index].name.en;
        });
    mkdirSync(join(folder, 'photos'), { recursive: true });
    for (const [english, both] of build(site)) site.text[english] = Object.fromEntries(langs.map((lang) => [lang, both[lang] ?? both.en]));
    save(site);
    console.log(`\nNext: put your pictures in ${join(folder, 'photos')}, edit ${file}, then run: node make-site.mjs build "${folder}"`);
} else {
    if (!existsSync(file)) stop(`No site.json in ${folder}. Start with: node make-site.mjs new "${folder}"`);
    let site;
    try {
        site = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
        stop(`site.json is not valid JSON: ${error.message}`);
    }
    check(site.choices);
    // Other styles bring other sentences: put them in site.json, ready to change.
    const fresh = [...build(site)].filter(([english]) => !site.text?.[english]);
    if (fresh.length) {
        site.text ??= {};
        for (const [english, both] of fresh) site.text[english] = Object.fromEntries(site.langs.map((lang) => [lang, both[lang] ?? both.en]));
        save(site);
        console.log(`${fresh.length} new sentences were added to "text" in site.json.`);
    }
}

function build(site) {
    const { choices, pages, langs, business } = site,
        { sections, wording, bar, drawing, DRAWINGS, PAGE } = markup(),
        sample = content(site.trade),
        dist = join(folder, 'dist'),
        known = new Map(),
        shown = new Map(),
        notes = [],
        files = new Map();
    const has = (page) => pages.includes(page),
        detail = has('products') && choices.product > 0,
        on = (group) =>
            (choices[group] === true || choices[group] > 0) &&
            (group !== 'menu' || site.homeMenu.some((id) => site.products.some((product) => product.id === id)));
    if (has('products') && !site.products.length) stop('"products" is one of the pages, but the list of products is empty. Fill it, or take the page out of "pages".');
    // Each sentence carries its number until the page is ready. So only sentences a visitor can see are counted.
    const note = (key, own) => {
        if (!known.has(key)) known.set(key, { number: known.size, own });
        return `\u0001${known.get(key).number}\u0002`;
    };
    const settle = (html) => {
        const keys = [...known.keys()];
        return html.replace(/\u0001(\d+)\u0002/g, (all, number) => {
            shown.set(keys[number], known.get(keys[number]).own);
            return '';
        });
    };
    const escape = (text) =>
        String(text ?? '')
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;');
    const pick = (value, lang) => (value && typeof value === 'object' ? (value[lang] ?? Object.values(value)[0]) : (value ?? ''));
    // Text from site.json goes into HTML, so it is made safe first. Sentences may keep simple tags such as <br>.
    const safe = (value, key) =>
        typeof value === 'string'
            ? ['photo', 'logo'].includes(key)
                ? value
                : escape(value)
            : Array.isArray(value)
              ? value.map((item) => safe(item))
              : value && typeof value === 'object'
                ? Object.fromEntries(
                      Object.entries(value).map(([name, item]) => [name, safe(item, name === 'photo' || name === 'logo' ? name : key)]),
                  )
                : value;
    const data = { ...safe({ ...site, photos: null, text: null }), photos: site.photos, text: site.text };

    const pictures = new Map(),
        taken = new Set(),
        drawn = new Map(),
        empty = new Set();
    const src = (name) => {
        // Nothing written: a drawing stands in, and the list at the end says so.
        let path = name in site.photos ? site.photos[name] : name;
        if (!path || !/[:./]/.test(path)) {
            // The mark stays in the address until the pages are finished: only pictures on a page are missing.
            return `${src(name === 'place' ? 'draw:shop:wide' : 'draw:shop:0')}?for=${name || 'products-or-gallery'}`;
        }
        if (name === 'place' && path.startsWith('draw:')) path = `${path.split(':').slice(0, 2).join(':')}:wide`;
        if (pictures.has(path)) return pictures.get(path);
        // "draw:scissors" is drawn in the colours of the site. "draw:scissors:2" asks for one of the four backgrounds, 0 to 3, "draw:scissors:wide" for a pattern to put behind words.
        if (path.startsWith('draw:')) {
            const [, shape, turn = drawn.size] = path.split(':');
            if (!DRAWINGS[shape]) stop(`There is no drawing "${shape}" (used as "${name}"). Use one of: ${Object.keys(DRAWINGS).join(', ')}`);
            const to = `img/${shape}-${turn === 'wide' ? turn : turn % 4}.svg`;
            drawn.set(to, drawing(shape, typeof choices.tone === 'object' ? choices.tone : toneOf(choices.tone), turn === 'wide' ? turn : +turn));
            pictures.set(path, to);
            return to;
        }
        let to = basename(path)
            .toLowerCase()
            .replace(/[^a-z0-9.]+/g, '-');
        while (taken.has(to)) to = `x${to}`;
        taken.add(to);
        pictures.set(path, `img/${to}`);
        return `img/${to}`;
    };

    const slugs = new Map();
    for (const product of site.products) {
        let slug =
            (product.slug ?? pick(product.name, 'en'))
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '') || product.id;
        while ([...slugs.values(), ...PAGES[5], 'index'].includes(slug)) slug += '-1';
        slugs.set(product.id, slug);
    }
    const name = (page, lang, item) =>
        `${page === 'home' ? 'index' : page === 'product' ? slugs.get(item) : page}${lang === langs[0] ? '' : `-${lang}`}.html`;
    const phone = pick(business.phone, langs[0]).replace(/[^\d+]/g, '');
    const outside = {
        tg: business.telegram && `https://t.me/${business.telegram.replace(/^@|^https:\/\/t\.me\//, '')}`,
        tel: phone && `tel:${phone}`,
        fb: business.facebook,
        privacy: business.privacy,
        map:
            business.map ||
            (pick(business.address, 'en') && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pick(business.address, 'en'))}`),
    };
    // Where the main button goes: the contact page, or straight to a call, to Telegram or to a booking page.
    const direct = { contact: '', tel: 'tel:', telegram: 'tg:' }[business.book || 'contact'] ?? business.book;
    if (direct === 'tel:' && !phone) stop('business.book is "tel", but business.phone is empty.');
    if (direct === 'tg:' && !outside.tg) stop('business.book is "telegram", but business.telegram is empty.');
    if (direct && !/^(tel:|tg:)$|^https:\/\//.test(direct)) stop('business.book is "contact", "tel", "telegram" or an address that starts with https://');
    let buttons = '';

    const write = (page, lang, item) => {
        const here = name(page, lang, item),
            first = (...groups) => groups.find(on) ?? 'end';
        // A page that was not chosen: its links go to the matching part of the home page.
        const goal = (to, id) => {
            const home = page === 'home' ? '' : name('home', lang);
            if (to === 'product') return detail ? name('product', lang, id) : `${home}#menu`;
            if (to === 'home' || has(to)) return name(to, lang);
            const part = { products: ['menu', 'features', 'steps'], contact: ['hours'], about: ['features', 'steps'], photos: ['gallery'] }[to];
            return `${home}#${part ? first(...part) : to}`;
        };
        const other = langs
            .filter((lang2) => lang2 !== lang)
            .map(
                (lang2) =>
                    `<a class="lang" lang="${lang2}" hreflang="${lang2}" href="${name(page, lang2, item)}">${new Intl.DisplayNames(lang2, { type: 'language' }).of(lang2)}</a>`,
            )
            .join('');
        const menu = pages.length > 1 ? pages : ['home', ...['menu', 'steps', 'gallery', 'hours'].filter(on)];
        const parts = sections({ lang, data, src, item, pages: menu, other, detail, note, sample: sample.text }).filter(
            ([group, number]) =>
                (PAGE[group] === page || group === 'nav' || group === 'foot') &&
                (group === 'end' || group === 'photos' || (number ? choices[group] === number : on(group))),
        );
        const wrap = ([group, number, , classes, html]) => {
            const tag = group === 'nav' || group === 'foot' ? 'div' : 'section';
            return `<${tag} class="sec ${number || group === 'end' ? `${group} ` : ''}${number ? `${PAGE[group] === 'home' ? group[0] : group}${number} ` : ''}${classes}"${tag === 'section' ? ` id="${group}"` : ''}>${html}</${tag}>`;
        };
        const middle = parts.filter(([group]) => group !== 'nav' && group !== 'foot').map(wrap);
        const lazy = (html) => html.replace(/<img src=/g, '<img loading="lazy" decoding="async" src=');
        let body = `${wrap(parts.find(([group]) => group === 'nav'))}\n<main>\n${middle.map((html, index) => (index ? lazy(html) : html)).join('\n')}\n</main>\n${lazy(wrap(parts.find(([group]) => group === 'foot')))}\n${bar(wording(lang, data, note, sample.text))}`;
        if (direct)
            body = body.replaceAll(
                '<a class="b" href="#contact"',
                `<a class="b" href="${escape(direct)}"${/^http/.test(direct) ? ' target="_blank" rel="noopener"' : ''}`,
            );
        // "See the menu" goes away when the site shows no products, features or steps. Without Telegram the call is the main button.
        if (goal('products').endsWith('#end')) body = body.replace(/<a class="b q" href="#products">[\s\S]*?<\/a>/g, '');
        if (!outside.tg) body = body.replace(/class="b q( one1)?" href="tel:"/g, 'class="b$1" href="tel:"');
        body = body
            .replace(/href="#product" data-item="([^"]+)"/g, (all, id) => `href="${goal('product', id)}" data-item="${id}"`)
            .replace(/href="#([a-z]+)"/g, (all, to) => `href="${goal(to)}"`);
        for (const [kind, url] of Object.entries(outside))
            body = url
                ? body.replaceAll(`href="${kind}:"`, `href="${escape(url)}"${/^http/.test(url) ? ' target="_blank" rel="noopener"' : ''}`)
                : body
                      .replace(new RegExp(`<li><a href="${kind}:"[\\s\\S]*?</a></li>`, 'g'), '')
                      .replace(new RegExp(`<a [^>]*href="${kind}:"[^>]*>[\\s\\S]*?</a>`, 'g'), '');
        body = settle(body);
        if (page === 'home' && lang === langs[0])
            buttons = [
                ...new Set(
                    [...body.matchAll(/<a class="b[^"]*" href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(
                        ([, to, words]) => `${words.replace(/<[^>]+>/g, '')} → ${to.replaceAll('&amp;', '&')}`,
                    ),
                ),
            ].join(' · ');
        const current = goal(page === 'product' ? 'products' : page);
        body = body.replace(/<nav aria-label[\s\S]*?<\/nav>|<dialog class="full"[\s\S]*?<\/dialog>/g, (block) =>
            block.replaceAll(`href="${current}"`, `href="${current}" aria-current="page"`),
        );
        if (business.formAction) body = body.replaceAll('<form class="f"', `<form class="f" action="${escape(business.formAction)}"`);

        const product = page === 'product' && site.products.find(({ id }) => id === item),
            firm = pick(business.name, lang);
        const heading =
            body
                .match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim() ?? firm;
        const title = page === 'home' ? `${escape(firm)} – ${heading}` : `${heading} – ${escape(firm)}`,
            about = escape(product ? pick(product.about, lang) : pick(business.description, lang));
        const absolute = (path) => (site.url ? new URL(path, site.url.endsWith('/') ? site.url : `${site.url}/`).href : '');
        const cover = product ? product.photo : (site.photos.place ?? 'place'),
            share = site.url && cover && !cover.startsWith('draw:') && src(cover);
        const facts =
            page === 'home'
                ? {
                      '@context': 'https://schema.org',
                      '@type': business.type || 'LocalBusiness',
                      name: firm,
                      telephone: phone || undefined,
                      address: pick(business.address, lang) || undefined,
                      url: site.url || undefined,
                      openingHoursSpecification: site.hours.map((row) => ({
                          '@type': 'OpeningHoursSpecification',
                          dayOfWeek: row.days.map((day) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][day]),
                          opens: row.open.padStart(5, '0'),
                          closes: row.close === '24:00' ? '23:59' : row.close.padStart(5, '0'),
                      })),
                  }
                : null;
        const attributes = {
            lang,
            'data-look': choices.look,
            'data-corner': choices.corner,
            'data-tone': typeof choices.tone === 'object' ? 'own' : choices.tone,
            'data-font': choices.font,
            'data-motion': choices.motion,
            'data-mode': 'page',
            'data-view': page,
            'data-symbol': site.money.symbol,
            'data-rate': site.money.rate || 0,
            'data-second': site.money.second,
            'data-tg': outside.tg ? outside.tg.slice(13) : null,
            'data-contact': direct === 'tel:' ? outside.tel : direct.startsWith('http') ? direct : goal('contact'),
        };
        files.set(
            here,
            `<!DOCTYPE html>
<html ${Object.entries(attributes)
                .filter(([, value]) => value != null)
                .map(([key, value]) => `${key}="${escape(value)}"`)
                .join(' ')}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${about}">
<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${about}">${site.url ? `<meta property="og:url" content="${escape(absolute(here))}">${share ? `<meta property="og:image" content="${escape(absolute(share))}">` : ''}<link rel="canonical" href="${escape(absolute(here))}">` : ''}
${langs.length > 1 && site.url ? langs.map((lang2) => `<link rel="alternate" hreflang="${lang2}" href="${escape(absolute(name(page, lang2, item)))}">`).join('') : ''}
<link rel="icon" href="${business.logo ? src(business.logo) : 'img/icon.svg'}">
<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="css/site.css">
<script>if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('m'); setTimeout(() => window.ready || document.documentElement.classList.remove('m'), 4000);</script>
${facts ? `<script type="application/ld+json">${JSON.stringify(facts).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
${body}
<script src="js/site.js" defer></script>
</body>
</html>
`,
        );
    };
    for (const lang of langs)
        for (const page of pages) {
            write(page, lang);
            if (page === 'products' && detail) for (const { id } of site.products) write('product', lang, id);
        }

    // The photo behind a whole section, only when one of its styles is on the site.
    const tidyUp = (text) =>
        text.replace(/(\/shop-(?:0|wide)\.svg)\?for=([\w-]+)/g, (all, picture, name) => {
            empty.add(name);
            return picture;
        });
    for (const [file, page] of files) files.set(file, tidyUp(page));
    const html = [...files.values()].join('\n'),
        rooms = [...css().matchAll(/\.([a-z]+\d)[^{}.]*\{[^{}]*var\(--room\)/g)].map(([, style]) => style),
        room = rooms.some((style) => new RegExp(`class="sec [^"]*\\b${style}\\b`).test(html));
    const wanted = faces(FONTS[choices.font]),
        tone = typeof choices.tone === 'object' ? choices.tone : null;
    files.set('fonts/fonts.css', `${wanted.map(({ rule }) => rule).join('\n')}\n`);
    files.set(
        'css/site.css',
        css() +
            `\n${room ? `:root { --room: url(../${tidyUp(src('place'))}); }\n` : ''}${tone ? `:root[data-tone="own"] { --brand: ${tone.brand}; --deep: ${tone.deep}; --accent: ${tone.accent}; --tint: ${tone.tint}; }\n` : ''}`,
    );
    const brand =
        typeof choices.tone === 'object' ? choices.tone.brand : toneOf(choices.tone).brand;
    files.set(
        'js/site.js',
        `${read('live.js')}\nstart(); window.ready = true;\n// The dish that was tapped flies to its place on the next page.\ndocument.addEventListener('click', (event) => { const link = event.target.closest('a[data-item]'), picture = link && $('img', link); if (picture) { picture.style.viewTransitionName = 'dish'; addEventListener('pageshow', () => picture.style.viewTransitionName = '', { once: true }); } });\nconst big = $('[data-big]'); if (big) big.style.viewTransitionName = 'dish';\n`,
    );
    files.set(
        'img/icon.svg',
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><rect width="34" height="34" rx="9" fill="${brand}"/><text x="17" y="24" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="700" font-size="20" fill="#fff">${escape([...pick(business.name, 'en')][0] ?? '')}</text></svg>\n`,
    );
    if (site.url)
        files.set(
            'sitemap.xml',
            `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...files.keys()]
                .filter((key) => key.endsWith('.html'))
                .map((key) => `<url><loc>${escape(new URL(key, site.url.endsWith('/') ? site.url : `${site.url}/`).href)}</loc></url>`)
                .join('\n')}\n</urlset>\n`,
        );

    // Only the pictures that are on a page.
    const written = [...files.values()].join('\n');
    for (const [path, to] of [...pictures]) {
        if (!written.includes(to)) {
            pictures.delete(path);
            continue;
        }
        if (drawn.has(to)) {
            files.set(to, `${drawn.get(to)}\n`);
            continue;
        }
        const from = path.startsWith('sample/') ? picture(path) : resolve(folder, path);
        if (!existsSync(from)) stop(`Picture not found: ${from}\nIt is written as "${path}" in site.json.`);
        files.set(to, readFileSync(from));
        if (!path.startsWith('sample/') && statSync(from).size > 400e3)
            notes.push(
                `${path} is ${Math.round(statSync(from).size / 1e3)} KB. Make it smaller: ffmpeg -i in.jpg -vf "scale='min(1600,iw)':-1" -quality 78 out.webp`,
            );
    }

    const record = join(folder, '.built.json'),
        hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16),
        before = existsSync(record) ? JSON.parse(readFileSync(record, 'utf8')) : {};
    const edited = Object.keys(before).filter(
        (path) => files.has(path) && existsSync(join(dist, path)) && hash(readFileSync(join(dist, path))) !== before[path],
    );
    if (edited.length && !flags.force)
        stop(
            `These files were changed by hand since the last build, and building would undo that:\n- ${edited.join('\n- ')}\nMove the change into site.json, or run again with --force.`,
        );
    for (const [path, text] of files) {
        mkdirSync(dirname(join(dist, path)), { recursive: true });
        writeFileSync(join(dist, path), text);
    }
    for (const { file: font } of wanted)
        for (const path of [font, `${dirname(font)}/LICENSE.txt`]) {
            mkdirSync(join(dist, 'fonts', dirname(path)), { recursive: true });
            copyFileSync(join(STYLES, 'fonts', path), join(dist, 'fonts', path));
        }
    // Pages and pictures an earlier build wrote and nobody uses now. Pages changed by hand stay.
    const old = Object.keys(before).filter((path) => !files.has(path) && existsSync(join(dist, path))),
        gone = old.filter((path) => hash(readFileSync(join(dist, path))) === before[path]),
        left = old.filter((path) => !gone.includes(path));
    for (const path of gone) unlinkSync(join(dist, path));
    writeFileSync(record, JSON.stringify(Object.fromEntries([...files].map(([path, text]) => [path, hash(text)])), null, 1));

    // What is still the sample, so nobody publishes it by accident.
    const same = (a, b) => JSON.stringify(pick(a, langs[0])) === JSON.stringify(pick(b, langs[0]));
    for (const key of ['name', 'phone', 'address', 'description'])
        if (same(business[key], sample.business[key])) notes.push(`business.${key} is still the sample`);
    if (!outside.tg) notes.push('business.telegram is empty, so Telegram buttons are left out');
    if (has('contact') && choices.contact !== 2 && !business.formAction)
        notes.push(`business.formAction is empty: the form ${outside.tg ? 'opens Telegram with the message' : 'cannot send anything yet'}`);
    for (const key of [...(has('products') || on('menu') ? ['products'] : []), ...(has('about') ? (choices.about === 1 ? ['years'] : choices.about === 3 ? ['people'] : []) : [])]) {
        const count = site[key].filter((row) => sample[key].some((old) => same(row.name ?? row.title, old.name ?? old.title))).length;
        if (count) notes.push(`${key}: ${count} of ${site[key].length} are still the sample`);
    }
    const pics = [...pictures.keys()].filter((path) => path.startsWith('sample/')).length;
    if (pics) notes.push(`${pics} of ${pictures.size} pictures are still the sample. No photo yet? Write "draw:" and a name instead, such as "draw:shop"`);
    if (empty.size) notes.push(`no picture is written for: ${[...empty].join(', ')}. A small shop is drawn there; write a photo or another "draw:" name`);
    const lines = [...pictures.keys()].filter((path) => path.startsWith('draw:')).length;
    if (lines) notes.push(`${lines} of ${pictures.size} pictures are drawings. They may go online; real photos say more`);
    const texts = [...shown]
        .filter(([english, both]) =>
            langs.every((lang) => (site.text?.[english]?.[lang] ?? both[lang] ?? both.en) === (both[lang] ?? both.en)),
        )
        .map(([, both]) => both[langs[0]] ?? both.en);
    // Short ones are mostly labels such as "Contact". The longer ones say something about the business, so they are listed.
    const long = texts.filter((words) => words.length > 18);
    if (long.length)
        notes.push(
            `${long.length} of ${shown.size} sentences on the site are still the sample:${long
                .slice(0, 12)
                .map((words) => `\n    "${words}"`)
                .join('')}${long.length > 12 ? `\n    … and ${long.length - 12} more` : ''}`,
        );
    const short = texts.filter((words) => words.length <= 18);
    if (short.length) notes.push(`${short.length} short ones are too. Labels can stay; check the rest: ${short.slice(0, 40).join(' | ')}`);
    // One language was rewritten and the other was forgotten.
    const half = [...shown].filter(([key, both]) => {
        const changed = langs.map((lang) => (site.text?.[key]?.[lang] ?? both[lang] ?? both.en) !== (both[lang] ?? both.en));
        return changed.includes(true) && changed.includes(false);
    });
    if (half.length) notes.push(`changed in one language only, the other is still the sample: ${half.map(([key]) => key).join(', ')}`);
    const missing =
        langs.length > 1 ? [...shown.keys()].filter((english) => site.text?.[english] && langs.some((lang) => !site.text[english][lang])) : [];
    if (missing.length) notes.push(`${missing.length} sentences miss a language, first: "${missing[0]}"`);
    const light = (hex) => {
        const [r, g, b] = hex
            .replace('#', '')
            .match(/../g)
            .map((part) => {
                const value = parseInt(part, 16) / 255;
                return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
            });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    if (typeof choices.tone === 'object') {
        const ratio = 1.05 / (light(choices.tone.brand) + 0.05);
        if (ratio < 4.5)
            notes.push(`White text on ${choices.tone.brand} is hard to read (${ratio.toFixed(1)}:1, needs 4.5:1). Use a darker brand colour`);
    }
    if (!site.url) notes.push('url is empty, so the share picture and sitemap are left out');
    if (left.length) notes.push(`no longer used but changed by hand, so still there: ${left.join(', ')}`);
    console.log(
        `${[...files.keys()].filter((key) => key.endsWith('.html')).length} pages in ${dist}\nButtons on the home page: ${buttons}\nTo do before it goes online:\n- ${notes.join('\n- ')}`,
    );
    return shown;
}
