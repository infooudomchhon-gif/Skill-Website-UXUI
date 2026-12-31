'use strict';
/* What moves and what answers a tap. The same file runs in the preview and in finished sites. */
const root = document.documentElement,
    $ = (s, p = document) => p.querySelector(s),
    $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Motion ---------- */
// Counts up to the number on the page, in Latin or Khmer digits. Anything else, such as "24/7" or "4.5", stays as it is.
function countUp(place) {
    const end = (place.dataset.count ||= place.textContent.trim()),
        [digits] = end.match(/[\d០-៩][\d០-៩,]*/) ?? [''],
        khmer = /[០-៩]/.test(digits),
        most = +digits.replace(/[០-៩]/g, (digit) => digit.charCodeAt(0) - 0x17e0).replaceAll(',', '');
    if (still || root.dataset.motion === 'calm' || !most || /[\d០-៩]/.test(end.replace(digits, ''))) return;
    const show = (number) => {
        const plain = digits.includes(',') ? number.toLocaleString('en') : String(number);
        place.textContent = end.replace(digits, khmer ? plain.replace(/\d/g, (digit) => String.fromCharCode(0x17e0 + +digit)) : plain);
    };
    let from;
    const tick = (now) => {
        const part = Math.min(1, (now - (from ??= now)) / 1400);
        show(Math.round(most * (1 - (1 - part) ** 3)));
        if (part < 1) requestAnimationFrame(tick);
    };
    show(0);
    requestAnimationFrame(tick);
}
const watch = new IntersectionObserver(
    (es) =>
        es.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add('seen');
                $$('[data-count]', e.target).forEach(countUp);
                watch.unobserve(e.target);
            }
        }),
    { threshold: 0.12 },
);
const moving = () => $$('.rv, .scene');
const replay = () => {
    moving().forEach((e) => {
        e.classList.remove('seen');
        watch.unobserve(e);
    });
    void document.body.offsetWidth;
    moving().forEach((e) => watch.observe(e));
    scrolled();
};
function words() {
    // Khmer has no spaces between words, so the browser's own word finder splits them.
    const cut = new Intl.Segmenter(root.lang, { granularity: 'word' });
    $$('.words').forEach((h) => {
        let k = 0;
        h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' '));
        [...h.childNodes].forEach((n) => {
            if (n.nodeType !== 3) {
                n.style?.setProperty('--k', k++);
                return;
            }
            const out = [];
            for (const s of cut.segment(n.data))
                if (s.isWordLike || !out.length || !s.segment.trim()) out.push(s.segment);
                else out[out.length - 1] += s.segment;
            n.replaceWith(
                ...out.map((w) => {
                    if (!w.trim()) return ' ';
                    const e = document.createElement('span');
                    e.className = 'w';
                    e.textContent = w;
                    e.style.setProperty('--k', k++);
                    return e;
                }),
            );
        });
    });
}
let lastY = 0;
function bars() {
    // A clear bar gets its background once the page moves; style 6 also leaves going down.
    const y = scrollY,
        page = root.dataset.mode === 'page',
        most = root.scrollHeight - innerHeight,
        far = Math.abs(y - lastY) > 6;
    $$('.nav > header').forEach((h) => {
        h.classList.toggle('on', page && y > 24);
        if (far || !page || y < 200) h.classList.toggle('away', page && y > lastY && y >= 200);
        h.style.setProperty('--read', most > 0 ? clamp(y / most) : 0);
    });
    if (far) lastY = y;
}
const clamp = (v) => Math.max(0, Math.min(1, v));
// On a finished website of one page the navigation marks the part that is being read.
function reading() {
    $$('.nav > header nav').forEach((nav) => {
        const links = $$('a:not(.lang)', nav),
            part = (a) => (a.getAttribute('href').startsWith('#') ? document.getElementById(a.hash.slice(1)) : null);
        if (!links.some(part)) return;
        let now = links[0],
            best = -Infinity;
        for (const a of links) {
            const top = part(a)?.getBoundingClientRect().top ?? Infinity;
            if (top < innerHeight * 0.4 && top > best) [now, best] = [a, top];
        }
        for (const a of links) {
            if (a === now) a.setAttribute('aria-current', part(a) ? 'true' : 'page');
            else a.removeAttribute('aria-current');
        }
    });
}
function scrolled() {
    const vh = innerHeight;
    bars();
    if (window.ready) reading();
    $$('[data-in]').forEach((e) => {
        const r = e.getBoundingClientRect();
        e.style.setProperty(
            '--in',
            still
                ? 1
                : e.matches('.line, .years, .lit')
                  ? clamp((vh * 0.75 - r.top) / Math.max(r.height, vh * 0.4))
                  : clamp((vh - r.top) / (vh * 0.9)),
        );
    });
    $$('.hero').forEach((e) => {
        const r = e.getBoundingClientRect();
        if (r.height) e.style.setProperty('--out', still ? 0 : clamp(-r.top / r.height));
    });
    $$('.walk').forEach((w) => {
        if (!w.offsetParent) return;
        const li = $$('li', w),
            mid = vh * (innerWidth < 860 ? 0.68 : 0.5);
        let at = 0;
        li.forEach((l, i) => {
            if (l.getBoundingClientRect().top < mid) at = i;
        });
        if (!li[at].matches('.now')) {
            li.forEach((l, i) => l.classList.toggle('now', i === at));
            swap(w, at);
        }
    });
}
let queued = 0;
addEventListener(
    'scroll',
    () => {
        queued ||= requestAnimationFrame(() => {
            queued = 0;
            scrolled();
        });
    },
    { passive: true },
);
addEventListener('resize', scrolled);
const swap = (p, n) => $$('.stack .shot', p).forEach((s, i) => s.classList.toggle('on', i === n));
let at = 0,
    timer = 0;
function step(n) {
    const h = $('.h1.hero');
    if (!h) return;
    at = n % 4;
    $$('.tab img', h).forEach((e, i) => e.classList.toggle('on', i === at));
    const b = $$('.route button', h);
    b.forEach((e, i) => {
        e.setAttribute('aria-pressed', i === at);
        e.classList.toggle('done', i < at);
    });
    const old = $('.note', h),
        note = old.cloneNode();
    note.textContent = b[at].textContent;
    note.style.setProperty('--c', b[at].style.getPropertyValue('--c'));
    old.replaceWith(note);
}
function run() {
    clearInterval(timer);
    $('.route')?.classList.toggle('runs', !still);
    if (!still) timer = setInterval(() => step(at + 1), 4000);
}

/* ---------- Clicks ---------- */
document.addEventListener('click', (e) => {
    const q = (s) => e.target.closest(s);
    let b;
    if (pageClick(q)) return;
    if ((b = q('[data-menu]'))) return $('.full', b.closest('.sec')).showModal();
    if ((b = q('[data-close]'))) return b.closest('dialog').close();
    if (e.target.matches('dialog')) return e.target.close();
    if ((b = q('.route button'))) {
        clearInterval(timer);
        b.parentNode.classList.remove('runs');
        return step([...b.parentNode.children].indexOf(b));
    }
    if ((b = q('.pick button'))) return choose(b);
    if ((b = q('[data-tab]'))) {
        $$('[data-tab]').forEach((x) => x.setAttribute('aria-pressed', x === b));
        return $$('.food li').forEach((l) => (l.hidden = b.dataset.tab !== '-1' && l.dataset.kind !== b.dataset.tab));
    }
    if ((b = q('.wall button'))) {
        const d = $('dialog.look'),
            i = $('img', d);
        i.src = $('img', b).src;
        i.alt = b.getAttribute('aria-label');
        return d.showModal();
    }
});
const choose = (b) => {
    const p = b.closest('.pick'),
        all = $$('button', p);
    all.forEach((x) => x.setAttribute('aria-pressed', x === b));
    swap(p, all.indexOf(b));
};
document.addEventListener('pointerover', (e) => {
    const b = e.target.closest?.('.pick button');
    if (b && e.pointerType === 'mouse') choose(b);
});
document.addEventListener(
    'toggle',
    (e) => {
        const a = e.target.closest?.('.acc');
        if (a && e.target.open) swap(a, $$('details', a).indexOf(e.target));
    },
    true,
);
document.addEventListener('pointermove', (e) => {
    if (still || e.pointerType !== 'mouse' || root.dataset.motion === 'calm') return;
    const el = e.target.closest?.('.hero, .tile');
    if (!el) return;
    const r = el.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5,
        tile = el.matches('.tile');
    el.style.setProperty(tile ? '--ly' : '--mx', x);
    el.style.setProperty(tile ? '--lx' : '--my', tile ? -y : y);
});
document.addEventListener('pointerout', (e) => {
    const t = e.target.closest?.('.tile');
    if (t && !t.contains(e.relatedTarget)) {
        t.style.setProperty('--lx', 0);
        t.style.setProperty('--ly', 0);
    }
});

/* ---------- Behaviour ---------- */
const DAY = matchMedia('(hover: hover)');
function cutLit() {
    $$('.lit').forEach((p) => {
        const s = [...new Intl.Segmenter(root.lang, { granularity: 'word' }).segment(p.textContent)],
            out = [];
        for (const w of s)
            if (w.isWordLike || !out.length) out.push(w.segment);
            else out[out.length - 1] += w.segment;
        p.replaceChildren(
            ...out.map((w, k) => {
                const e = document.createElement('span');
                e.textContent = w;
                e.style.setProperty('--k', k);
                return e;
            }),
        );
        p.style.setProperty('--n', out.length);
    });
}
function giant() {
    $$('.giant').forEach((e) => {
        if (!e.offsetParent) return;
        e.style.fontSize = '100px';
        e.style.fontSize = Math.min(420, ((100 * e.parentNode.clientWidth) / e.offsetWidth) * 0.985) + 'px';
    });
}
function rolls() {
    $$('.shelf').forEach((s) => {
        const l = $('.slide', s),
            a = $('.arrows', s);
        if (!s.offsetParent) return;
        const most = l.scrollWidth - l.clientWidth;
        a.hidden = most < 4;
        $('[data-roll="-1"]', a).disabled = l.scrollLeft < 4;
        $('[data-roll="1"]', a).disabled = l.scrollLeft > most - 4;
    });
}
const usd = (c) => (root.dataset.symbol ?? '$') + (c / 100).toFixed(2),
    khr = (c) =>
        +root.dataset.rate ? (Math.round((c * root.dataset.rate) / 10000) * 100).toLocaleString('en') + ' ' + root.dataset.second : '';
function sum(box, dq = 0) {
    if (!box) return;
    const o = $('output', box),
        n = Math.max(1, Math.min(20, +o.textContent + dq)),
        c = $$('.opts :checked', box).reduce((s, i) => s + +i.dataset.add, +box.dataset.buy) * n;
    o.textContent = n;
    [box, $('.bar')].forEach((b) => {
        const u = b && $('[data-usd]', b);
        if (!u) return;
        // A price in words, or none: there is nothing to add up.
        const fixed = box.dataset.buy !== '';
        u.parentNode.style.display = fixed ? '' : 'none';
        if (!fixed) return;
        u.textContent = usd(c);
        $('[data-khr]', b).textContent = khr(c);
        // The old price grows with the choices and the amount, like the price.
        const was = $('[data-was]', b);
        if (was) was.textContent = usd(c + (+was.dataset.was - +box.dataset.buy) * n);
        u.classList.remove('bump');
        void u.offsetWidth;
        if (!still) u.classList.add('bump');
    });
}
function sift(sec) {
    const kind = +($('[data-kind][aria-pressed="true"]', sec)?.dataset.kind ?? -1),
        q = ($('[data-find]', sec)?.value ?? '').trim().toLowerCase(),
        ul = $('.goods', sec),
        cut = kind >= 0 || !!q;
    let n = 0;
    $$('li[data-k]', ul).forEach((l) => {
        const hide = (kind >= 0 && +l.dataset.k !== kind) || !l.dataset.s.includes(q);
        if (l.hidden && !hide && !still) l.animate([{ opacity: 0, translate: '0 16px' }, {}], { duration: 350, easing: 'ease-out' });
        l.hidden = hide;
        n += !hide;
    });
    ul.classList.toggle('cut', cut);
    $('.none', sec).hidden = n > 0;
}
document.addEventListener('input', (e) => {
    const s = e.target.closest('.sec');
    if (e.target.matches('[data-find]')) sift(s);
    if (e.target.dataset.add) sum(e.target.closest('[data-buy]'));
});
const KM = () => root.lang === 'km',
    say = (en, km) => (KM() ? km : en);
const tgUrl = (text) => `https://t.me/${root.dataset.tg}?text=${encodeURIComponent(text)}`;
function thanks(f, title, text) {
    const d = document.createElement('div');
    d.className = 'thanks';
    d.setAttribute('role', 'status');
    d.innerHTML =
        '<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="31"/><path d="m22 37 10 10 19-21"/></svg><h3></h3><p></p>';
    $('h3', d).textContent = title;
    $('p', d).textContent = text;
    f.replaceWith(d);
}
async function send(f) {
    // Says "thank you" only when the message really went somewhere.
    const d = new FormData(f),
        text = [d.get('topic'), d.get('name'), d.get('contact'), d.get('message')].filter(Boolean).join('\n');
    if (d.get('website')) return;
    if (root.dataset.sample)
        return thanks(f, say('Thank you.', 'អរគុណ!'), say('This is a sample, so nothing was sent.', 'នេះជាគំរូ ដូច្នេះមិនបានផ្ញើសារទេ។'));
    const note = $('.fail', f) ?? f.appendChild(Object.assign(document.createElement('p'), { className: 'fail' }));
    note.setAttribute('role', 'alert');
    note.textContent = '';
    if (f.getAttribute('action')) {
        const b = $('button', f);
        b.disabled = true;
        try {
            const r = await fetch(f.action, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
            if (!r.ok) throw r;
            thanks(f, say('Thank you.', 'អរគុណ!'), say('We have your message and will answer soon.', 'យើងទទួលបានសារហើយ នឹងឆ្លើយតបឆាប់ៗ។'));
        } catch {
            b.disabled = false;
            note.textContent = say('The message was not sent. Please try again or call us.', 'សារមិនបានផ្ញើទេ។ សូមព្យាយាមម្ដងទៀត ឬទូរស័ព្ទមកយើង។');
        }
        return;
    }
    if (root.dataset.tg) {
        open(tgUrl(text), '_blank', 'noopener');
        note.textContent = say('Press send in Telegram to finish.', 'សូមចុចផ្ញើក្នុង Telegram ដើម្បីបញ្ចប់។');
        return;
    }
    note.textContent = say('This form is not connected yet. Please call us.', 'ទម្រង់នេះមិនទាន់ភ្ជាប់ទេ។ សូមទូរស័ព្ទមកយើង។');
}
function order() {
    const box = $$('[data-buy]').find((e) => e.offsetParent);
    if (!box) return;
    const price = $('[data-usd]', box),
        what = [`${$('output', box).textContent} × ${box.dataset.name}`, ...$$('.opts :checked', box).map((i) => i.value)].join(', '),
        text = price ? `${what} = ${price.textContent}` : what;
    if (root.dataset.sample) toast();
    else if (root.dataset.tg) open(tgUrl(text), '_blank', 'noopener');
    else location.href = root.dataset.contact || 'index.html';
}
function toast() {
    const t = $('.toast');
    if (!t) return;
    t.classList.add('on');
    setTimeout(() => t.classList.remove('on'), 1500);
}
function today() {
    $$('[data-hours]').forEach((e) => {
        const f = Object.fromEntries(
                new Intl.DateTimeFormat('en-GB', {
                    timeZone: e.dataset.zone,
                    weekday: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                    hourCycle: 'h23',
                })
                    .formatToParts(new Date())
                    .map((x) => [x.type, x.value]),
            ),
            d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(f.weekday),
            now = `${f.hour}:${f.minute}`,
            all = e.dataset.hours.split(',').map((x) => x.split('-').map((y) => y.padStart(5, '0'))),
            on = ([a, b], late) => !!b && (b > a ? !late && now >= a && now < b : late ? now < b : now >= a),
            open = on(all[d]) || on(all[(d + 6) % 7], true),
            dl = $('dl', e.parentNode);
        e.hidden = false;
        e.classList.toggle('shut', !open);
        if (!open) $('span', e).textContent = e.dataset.shut;
        $$('dt, dd', dl)
            .slice(d * 2, d * 2 + 2)
            .forEach((x) => x.classList.add('day'));
    });
}
document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target,
        bad = $(':invalid:not(fieldset)', f);
    if (bad) {
        $$('[required]', f).forEach((i) => (i.style.borderColor = i.validity.valid ? '' : '#b91c1c'));
        return bad.focus();
    }
    send(f);
});
document.addEventListener(
    'scroll',
    (e) => {
        if (e.target.matches?.('.slide')) rolls();
    },
    true,
);
document.addEventListener('pointermove', (e) => {
    const r = e.pointerType === 'mouse' && e.target.closest?.('.rows'),
        a = r && e.target.closest('a'),
        p = $$('.peek').find((x) => x.offsetParent);
    if (!p) return;
    p.classList.toggle('on', !!a);
    if (!a) return;
    const b = p.parentNode.getBoundingClientRect(),
        i = $('img', p),
        src = $('img', a).src;
    if (i.src !== src) i.src = src;
    p.style.setProperty('--px', Math.min(e.clientX - b.left + 190, b.width - 160) + 'px');
    p.style.setProperty('--py', e.clientY - b.top + 'px');
});
function pageClick(q) {
    let b;
    if (q('[data-order]')) {
        order();
        return 1;
    }
    if ((b = q('[data-kind]'))) {
        $$('[data-kind]', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === b));
        sift(b.closest('.sec'));
        return 1;
    }
    if ((b = q('[data-roll]'))) {
        const l = $('.slide', b.closest('.shelf'));
        l.scrollBy({ left: b.dataset.roll * (l.firstElementChild.offsetWidth + 18) * 2, behavior: still ? 'auto' : 'smooth' });
        return 1;
    }
    if ((b = q('[data-q]'))) {
        sum(b.closest('[data-buy]'), +b.dataset.q);
        return 1;
    }
    if ((b = q('.thumbs button'))) {
        const big = $('.big', b.closest('.buy'));
        $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === b));
        big.dataset.v = b.dataset.view;
        $('img', big).src = $('img', b).src;
        return 1;
    }
}

/* Everything that has to run once the sections are on the page. */
function start() {
    if (root.dataset.motion === 'full' && !still) words();
    cutLit();
    step(0);
    run();
    today();
    $$('[data-buy]').forEach((b) => sum(b));
    $$('.bump').forEach((e) => e.classList.remove('bump'));
    moving().forEach((e) => watch.observe(e));
    $$('.slide').forEach((l) => l.addEventListener('scroll', rolls, { passive: true }));
    fitAll();
}
function fitAll() {
    giant();
    rolls();
    scrolled();
}
addEventListener('resize', fitAll);
document.fonts.ready.then(fitAll);
