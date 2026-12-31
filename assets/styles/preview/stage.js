/* The preview only: draws every style, listens to the panel and marks what was chosen. */
root.dataset.sample = 1;
let CONTENT = null;
// Each picture is unpacked once, so the many places that show it share one copy.
const unpacked = {};
const src = (name) => {
    let path = CONTENT.photos[name] ?? name;
    if (name === 'place' && path.startsWith('draw:')) path = `${path.split(':').slice(0, 2).join(':')}:wide`;
    if (path.startsWith('draw:')) {
        const tone = getComputedStyle(root),
            colours = Object.fromEntries(['brand', 'deep', 'tint'].map((key) => [key, tone.getPropertyValue(`--${key}`).trim()])),
            [, shape, turn = Object.keys(DRAWINGS).indexOf(shape)] = path.split(':');
        return (unpacked[path + colours.brand] ??= URL.createObjectURL(new Blob([drawing(shape, colours, turn === 'wide' ? turn : +turn)], { type: 'image/svg+xml' })));
    }
    const file = (CONTENT.photos[name] ?? name).replace(/^sample\/|\.webp$/g, '');
    return (unpacked[file] ??= URL.createObjectURL(new Blob([Uint8Array.from(atob(IMG[file]), (c) => c.charCodeAt(0))], { type: 'image/webp' })));
};
/* The sample business: its text, prices and pictures. */
function business(trade) {
    CONTENT = TRADES[trade] ?? TRADES.restaurant;
    root.dataset.symbol = CONTENT.money.symbol;
    root.dataset.rate = CONTENT.money.rate;
    root.dataset.second = CONTENT.money.second;
    root.style.setProperty('--room', `url(${src('place')})`);
}
let S = null;
function page(lang, item) {
    const km = lang === 'km',
        t = (en, kh) => (km ? kh : en),
        parts = sections({ lang, data: CONTENT, src, item }).filter((x) => x[0] !== 'photos');
    const label = {
        products: t('Products', 'ផលិតផល'),
        product: t('One product', 'ផលិតផលមួយ'),
        about: t('About us', 'អំពីយើង'),
        contact: t('Contact', 'ទំនាក់ទំនង'),
        foot: 'Footer',
        nav: t('Navigation', 'របារម៉ឺនុយ'),
        hero: 'Hero',
        features: t('Features', 'ចំណុចពិសេស'),
        steps: t('Steps', 'ជំហាន'),
    };
    return (
        parts
            .map(
                ([g, n, name, c, html]) =>
                    `<section class="sec ${n || g === 'end' ? g : ''} ${n ? (PAGE[g] === 'home' ? g[0] : g) + n : ''} ${c}" data-g="${g}" data-n="${n}"><div class="tag"><b>${n ? `${label[g]} ${n}` : name}</b>${n ? `<span>${name}</span>` : ''}${g === 'end' ? '' : `<button data-use></button>`}</div>${html}${g === 'nav' ? `<div class="then" inert><p>${t('After scrolling down', 'ក្រោយរមូរចុះក្រោម')}</p>${html.split('</header>')[0].replace('<header>', '<header class="on">')}</header></div>` : ''}</section>`,
            )
            .join('') +
        bar(wording(lang, CONTENT)) +
        `<p class="toast" role="status">${t('Sample button', 'ប៊ូតុងគំរូ')}</p>`
    );
}
const tell = (m) => parent.postMessage({ story: 1, ...m }, '*');
document.addEventListener('click', (e) => {
    const q = (s) => e.target.closest(s);
    let b;
    if ((b = q('[data-use]'))) {
        const s = b.closest('.sec');
        return tell({ pick: s.dataset.g, n: +s.dataset.n });
    }
    if (!(b = q('a'))) return;
    e.preventDefault();
    const h = b.getAttribute('href');
    b.closest('dialog')?.close();
    if (h[0] !== '#') return toast();
    flyer = b.dataset.item && $('img', b);
    if (h === '#' + S.view && !b.dataset.item) scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    tell({ view: h.slice(1), item: b.dataset.item });
});

/* ---------- The panel sends the whole choice each time ---------- */
const top0 = () =>
    $$('.sec')
        .filter((s) => (s.offsetParent && s.dataset.g !== 'nav') || S?.mode === 'all')
        .find((s) => s.getBoundingClientRect().bottom > innerHeight * 0.3);
let flyer = null,
    ready = Promise.resolve();
function apply(next) {
    const old = S,
        moved = old && (old.view !== next.view || (next.view === 'product' && old.item !== next.item)),
        keep = old && !moved ? top0() : null,
        key = keep && [keep.dataset.g, keep.dataset.n],
        off = keep?.getBoundingClientRect().top;
    S = next;
    const drawn = JSON.stringify(CONTENT ?? '').includes('draw:'),
        draw = !old || (drawn && old.tone !== S.tone) || old.trade !== S.trade || old.lang !== S.lang || old.item !== S.item || (old.motion === 'full') !== (S.motion === 'full'),
        km = S.lang === 'km';
    for (const k of ['look', 'corner', 'tone', 'font', 'motion', 'mode', 'view']) root.dataset[k] = S[k];
    root.lang = S.lang;
    root.classList.toggle('m', !still);
    root.style.scrollBehavior = 'auto';
    if (old?.trade !== S.trade || (drawn && old.tone !== S.tone) || !CONTENT) business(S.trade);
    if (draw) {
        watch.disconnect();
        document.body.innerHTML = page(S.lang, S.item);
        start();
    }
    $$('.sec').forEach((s) => {
        const g = s.dataset.g,
            n = +s.dataset.n,
            on = g === 'end' || (n ? S[g] === n : S[g]),
            here = PAGE[g] === S.view;
        s.classList.toggle('off', S.mode === 'all' ? !here : !on || !(here || g === 'nav' || g === 'foot'));
        const b = $('[data-use]', s);
        if (b) {
            b.setAttribute('aria-pressed', !!on);
            b.textContent = on ? (km ? '✓ បានជ្រើស' : '✓ Chosen') : km ? 'ប្រើមួយនេះ' : 'Use this';
        }
    });
    $$('.nav nav a, .full div a').forEach((a) => {
        const h = a.getAttribute('href').slice(1);
        if (h === (S.view === 'product' ? 'products' : S.view)) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    const same = key && old.mode === S.mode && $$(`[data-g="${key[0]}"][data-n="${key[1]}"]`)[0];
    if (same && same.offsetParent) scrollBy(0, same.getBoundingClientRect().top - off);
    else if (old) scrollTo(0, 0);
    root.style.scrollBehavior = '';
    fitAll();
}
addEventListener('message', ({ data: d }) => {
    if (!d?.story) return;
    if (d.state) {
        const change =
            S &&
            (S.view !== d.state.view || S.item !== d.state.item) &&
            S.mode === 'page' &&
            d.state.mode === 'page' &&
            !still &&
            document.startViewTransition;
        if (change) {
            // The dish that was tapped flies to its place on the next page.
            const from = d.state.view === 'product' && flyer?.isConnected ? flyer : null;
            flyer = null;
            if (from) from.style.viewTransitionName = 'dish';
            let big;
            const v = document.startViewTransition(() => {
                if (from) from.style.viewTransitionName = '';
                apply(d.state);
                big = from && $$('[data-big]').find((e) => e.offsetParent);
                if (big) big.style.viewTransitionName = 'dish';
            });
            ready = v.updateCallbackDone.catch(() => {});
            v.ready.catch(() => {});
            v.finished.finally(() => {
                if (big) big.style.viewTransitionName = '';
            });
        } else apply(d.state);
    }
    if (d.go)
        ready.then(() => {
            const s = $$(`[data-g="${d.go[0]}"]`).find((x) => (S.mode === 'page' ? x.offsetParent : +x.dataset.n === d.go[1]));
            if (S.mode === 'page' && d.go[0] === 'foot') scrollTo(0, 1e7);
            else s?.scrollIntoView({ behavior: 'auto' });
        });
    if (d.replay) {
        replay();
        step(0);
        run();
    }
});
tell({ ready: 1, still });
