/* The HTML of every style, shared by the preview and by scripts/make-site.mjs. The files are read in the order of their numbers.

   One style is one entry:  [group, number, name in the preview, classes, HTML]
   Number 0 is a section with one style that can only be shown or hidden.

   Inside the HTML:
     t('hero5.title', 'English', 'Khmer')   a sentence and its name. site.json and trades/ replace it under "text" by that name.
                             A name is where the sentence stands and what it is; two places may share one.
     T('English', 'Khmer')   a word of the preview itself, never on a finished site.
     p(value)                the right language of a value such as { "en": "…", "km": "…" }.
     img('place')            a picture from "photos". pic(product.photo) shows a path.
   Line breaks between two tags are taken out again (tidy), so write each tag on its own line. */

/* The page each group belongs to. */
const PAGE = {
    nav: 'home',
    hero: 'home',
    features: 'home',
    steps: 'home',
    menu: 'home',
    gallery: 'home',
    hours: 'home',
    faq: 'home',
    end: 'home',
    photos: 'photos',
    products: 'products',
    product: 'product',
    about: 'about',
    contact: 'contact',
    foot: 'footer',
};
const ICON = {
    tg: '<path d="m21 4-3 16-6.500-4.500L8 19l-.500-6L21 4ZM7.500 13 3 11.500 21 4"/>',
    call: '<path d="M6.500 3h3l1.500 5-2 1.500a12 12 0 0 0 5.500 5.500l1.500-2 5 1.500v3a2.500 2.500 0 0 1-2.500 2.500C10.500 20 4 13.500 4 5.500A2.500 2.500 0 0 1 6.500 3Z"/>',
    pin: '<path d="M12 21s7-6.500 7-11.500a7 7 0 1 0-14 0C5 14.500 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4V5ZM8 9.500h8M8 12.500h5"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    go: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    fb: '<path d="M14.500 21v-8h3l.500-3.500h-3.500V7.500c0-1.200.600-1.800 1.900-1.800H18V2.600c-.500-.100-1.400-.100-2.300-.100-2.700 0-4.700 1.600-4.700 4.700v2.300H8V13h3v8"/>',
};
const icon = (name) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
const tidy = (html) => html.replace(/>\s*\n\s*</g, '><').trim();
const letters = (text, lang) => [...new Intl.Segmenter(lang === 'km' ? 'km' : 'en').segment(text)].map((part) => part.segment);

/* The bar at the bottom of a phone. */
const bar = (t) =>
    tidy(`
    <div class="bar">
        <p class="price two2"><span data-usd></span><small data-khr></small></p>
        <button class="b two2" data-order>${t('button.order', 'Add to order', 'កុម្ម៉ង់')}</button>
        <a class="b q one1" href="tel:">${t('button.call', 'Call', 'ទូរស័ព្ទ')}</a>
        <a class="b q one1" href="map:">${t('button.map', 'Map', 'ផែនទី')}</a>
        <a class="b one1" href="tg:">Telegram</a>
    </div>`);

/* Finds a sentence: first in the site's own text, then in the sample of the trade, then the words in the markup.
   note(key, sample) hears about every sentence; what it returns is put behind the sentence. */
const wording =
    (lang, data, note = () => '', sample = {}) =>
    (key, en, km) => {
        const own = sample[key] ?? { en, km };
        return (data.text?.[key]?.[lang] ?? own[lang] ?? own.en) + note(key, own);
    };

/* All styles in one language.
   data: the content (a file of trades/, or site.json).   src(name): the address of a picture.   item: the id of the product to show.
   pages: what the navigation lists.   other: links to the other languages.   detail: false when products have no page of their own.
   note, sample: see wording. */
function sections({ lang, data, src, item, pages = ['home', 'products', 'about', 'contact'], other = '', detail = true, note, sample }) {
    const km = lang === 'km';
    const T = (en, kh) => (km ? kh : en);
    const t = wording(lang, data, note, sample);
    const p = (value) => (value == null ? '' : typeof value === 'object' ? (value[lang] ?? value.en ?? Object.values(value)[0]) : String(value));
    const pic = (file, alt = '') => `<img src="${src(file)}" alt="${alt}">`,
        img = pic;

    const { business, products: goods, kinds, money } = data;
    const name = p(business.name),
        phone = p(business.phone),
        addr = p(business.address);
    const hours = data.hours.map((row) => `${p(row.label)} <span class="nb">${row.open} – ${row.close}</span>`);
    // A price is a number, or words ("from $8"), or left out. Only numbers can be added up.
    const fixed = (product) => typeof product.price === 'number';
    const cents = (product) => Math.round(product.price * 100);
    const usd = (amount) => money.symbol + (amount / 100).toFixed(2);
    const cost = (product) => (fixed(product) ? usd(cents(product)) : p(product.price));
    // Money in "site.json" is a number or words. Every new kind of price goes through here.
    const worth = (value) => (typeof value === 'number' ? usd(Math.round(value * 100)) : p(value));
    // "was" is the old price. It shows only beside a price, struck through.
    const old = (product) =>
        worth(product.was) && cost(product) ? `<s class="was"${typeof product.was === 'number' ? ` data-was="${Math.round(product.was * 100)}"` : ''}>${worth(product.was)}</s>` : '';
    const tag = (product, more = '') => (cost(product) ? `<b>${old(product)}${cost(product)}${more}</b>` : '');
    const khr = (amount) => (money.rate ? (Math.round((amount * money.rate) / 10000) * 100).toLocaleString('en') + ' ' + money.second : '');
    // The name in the other language, small, under the first one.
    const also = (product) => {
        const second = typeof product.name === 'object' && Object.entries(product.name).find(([key]) => key !== lang);
        return second ? `<small lang="${second[0]}">${second[1]}</small>` : '';
    };

    const label = {
        home: () => t('nav.home', 'Home', 'ទំព័រដើម'),
        products: () => t('nav.products', 'Menu', 'មុខម្ហូប'),
        about: () => t('nav.about', 'About us', 'អំពីយើង'),
        photos: () => t('nav.photos', 'Photos', 'រូបភាព'),
        contact: () => t('nav.contact', 'Contact', 'ទំនាក់ទំនង'),
        menu: () => t('nav.products', 'Menu', 'មុខម្ហូប'),
        steps: () => t('nav.steps', 'How it works', 'របៀបកក់'),
        gallery: () => t('nav.photos', 'Photos', 'រូបភាព'),
        hours: () => t('nav.hours', 'Visit us', 'ទីតាំង'),
    };
    const links = pages.map((page) => [page, label[page]()]);
    const list = links.map(([to, text]) => `<a href="#${to}">${text}</a>`).join('');
    const letter = `<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="var(--brand)" stroke="var(--mark, transparent)" stroke-width="1.5"/><text x="17" y="24" text-anchor="middle" font-weight="700" font-size="20" fill="#fff" stroke="none">${[...name.replace(/&\w+;/g, '')][0] ?? ''}</text></svg>`;
    const table =
        '<svg viewBox="0 0 34 34" fill="currentColor" aria-hidden="true"><path d="M4 9.5C4 7 6 6 8 6h18c2 0 4 1 4 3.5S28 13 26 13H8c-2 0-4-1-4-3.5Z"/><path d="M15 13h4v11c0 1.5 5 2 5 4H10c0-2 5-2.5 5-4Z"/></svg>';
    const logo = `<a class="logo" href="#home">${business.logo ? pic(business.logo) : business.type === 'Restaurant' ? table : letter}<span>${name}</span></a>`;
    const nav = `<nav aria-label="${t('label.sections', 'Sections', 'ផ្នែក')}">${list}${other}</nav>`;
    // The other language beside the menu button of a phone. More than one stays inside the menu.
    const quick = other.split('</a>').length === 2 ? other.replace('class="lang"', 'class="lang quick"') : '';
    const book = t('button.book', 'Book a table', 'កក់តុ');
    const burger = `<button class="menu" data-menu aria-label="${t('label.open-menu', 'Open menu', 'បើកម៉ឺនុយ')}"><i></i></button>`;
    const full = `
        <dialog class="full" aria-label="${t('button.menu', 'Menu', 'ម៉ឺនុយ')}">
            <button class="x" data-close aria-label="${t('label.close', 'Close', 'បិទ')}">×</button>
            <div>${links.map(([to, text], index) => `<a href="#${to}" style="--i:${index}">${text}</a>`).join('')}${other}<p>${phone}</p></div>
        </dialog>`;
    const acts = `
        <div class="acts rv" style="--i:2">
            <a class="b" href="#contact">${book}</a><a class="b q" href="#products">${t('button.products', 'See the menu', 'មើលមុខម្ហូប')}</a>
        </div>`;
    const wall = data.gallery
        .map((photo, index) => `<button class="rv" style="--i:${index % 4}" aria-label="${p(photo.alt)}">${pic(photo.photo)}</button>`)
        .join('');
    // No invented streets: a pin with the real address, or the client's own picture of the map ("map" in photos). A tap opens the real map.
    const map = `
        <a class="map rv" href="map:" aria-label="${t('button.open-map', 'Open the map', 'បើកផែនទី')}">
            ${data.photos.map ? pic('map') : `<svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor">${[70, 150, 240, 340, 450].map((r) => `<circle cx="400" cy="280" r="${r}"/>`).join('')}</g><circle cx="400" cy="280" r="70" fill="currentColor" opacity=".25" stroke="none"/></svg><span class="pin">${icon('pin')}<span><b>${name}</b>${addr && `<small>${addr}</small>`}</span></span>`}
        </a>`;
    const h1 = (key, en, kh) => `<h1 class="words rv">${t(key, en, kh)}</h1>`;
    const say = (key, en, kh) => `<p class="say rv" style="--i:1">${t(key, en, kh)}</p>`;

    const all = {
        lang,
        km,
        T,
        t,
        p,
        pic,
        img,
        src,
        icon,
        data,
        goods,
        kinds,
        item,
        name,
        phone,
        addr,
        hours,
        fixed,
        cents,
        usd,
        khr,
        cost,
        tag,
        old,
        also,
        pages,
        detail,
        links,
        list,
        other,
        quick,
        logo,
        nav,
        book,
        burger,
        full,
        acts,
        wall,
        map,
        h1,
        say,
    };
    return [navigation, hero, homeParts, products, pages_, footers]
        .flatMap((group) => group(all))
        .map((entry) => [...entry.slice(0, 4), tidy(entry[4])]);
}
