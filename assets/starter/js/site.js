// The website: the language buttons, the navigation, the motion while scrolling and the 3D restaurant.
(() => {
    'use strict';
    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-set-lang]');
        if (!button) return;
        // The starter has one file per language. On a server, set a cookie and reload instead.
        const page = location.pathname.split('/').pop().replace(/(-km)?\.html$/, '') || 'index';
        location.href = `${page}${button.dataset.setLang === 'km' ? '-km' : ''}.html`;
    });

    // One step is always open, so its picture never disappears.
    for (const step of document.querySelectorAll('.steps summary')) {
        step.addEventListener('click', (event) => { if (step.parentElement.open) event.preventDefault(); });
    }

    // ---------- Navigation: solid once the page moves, and always showing the section being read ----------
    const bar = document.querySelector('[data-bar]');
    const links = [...bar.querySelectorAll('nav a')];
    // Links to another page have no section here; on those pages the server marks the current link.
    const sections = links.map((link) => (link.hash && link.pathname === location.pathname ? document.querySelector(link.hash) : null));
    const here = links.findIndex((link) => link.hasAttribute('aria-current'));
    const nav = bar.querySelector('nav');
    let current;
    const follow = () => {
        const far = document.documentElement.scrollHeight - innerHeight;
        bar.classList.toggle('clear', scrollY < 24);
        bar.style.setProperty('--read', Math.min(1, scrollY / Math.max(1, far)).toFixed(4));
        const tops = sections.map((section) => section?.getBoundingClientRect().top ?? Infinity);
        const reading = here >= 0 ? here : tops.findLastIndex((top) => top < innerHeight * 0.4);
        if (reading === current) return;
        current = reading;
        links.forEach((link, i) => (i === reading ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')));
        mark();
        const link = links[reading];
        nav.scrollTo({ left: link ? link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2 : 0, behavior: 'smooth' });
    };
    const mark = () => {
        const link = links[current];
        const pill = nav.querySelector('.mark').style;
        pill.setProperty('--on', link && getComputedStyle(link).backgroundColor === 'rgba(0, 0, 0, 0)' ? 1 : 0);
        if (!link) return;
        pill.setProperty('--x', `${link.offsetLeft}px`);
        pill.setProperty('--w', `${link.offsetWidth}px`);
    };
    let waiting = false;
    addEventListener('scroll', () => {
        if (waiting) return;
        waiting = true;
        requestAnimationFrame(() => { waiting = false; follow(); });
    }, { passive: true });
    addEventListener('resize', () => { follow(); mark(); });
    document.fonts?.ready.then(mark);
    follow();

    // ---------- On a phone the links open under the bar ----------
    const burger = bar.querySelector('[data-menu]');
    const fold = (open) => {
        bar.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', String(open));
        if (open) nav.scrollTop = 0;
    };
    matchMedia('(max-width: 720px)').addEventListener('change', () => fold(false));
    burger.addEventListener('click', () => fold(!bar.classList.contains('open')));
    bar.addEventListener('focusout', (event) => {
        if (event.relatedTarget && !bar.contains(event.relatedTarget)) fold(false);
    });
    document.addEventListener('click', (event) => { if (!burger.contains(event.target) && (!nav.contains(event.target) || event.target.closest('a'))) fold(false); });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !bar.classList.contains('open')) return;
        fold(false);
        burger.focus();
    });

    // ---------- Hero: one table from hello to paid, on the real screens ----------
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hero = document.querySelector('[data-hero]');
    if (hero) tellStory();
    function tellStory() {
        const route = hero.querySelector('.route');
        const stops = [...route.children];
        let stop = 0;
        let chosen = -Infinity;
        const goTo = (next) => {
            stop = next;
            stops.forEach((button, i) => {
                button.setAttribute('aria-pressed', String(i === stop));
                button.classList.toggle('done', i < stop);
            });
            for (const list of ['.tablet img', '.notes p']) hero.querySelectorAll(list).forEach((item, i) => item.classList.toggle('on', i === stop));
        };
        route.addEventListener('click', (event) => {
            const picked = stops.indexOf(event.target.closest('button'));
            if (picked < 0) return;
            chosen = performance.now();
            route.classList.remove('runs');
            goTo(picked);
        });
        if (still) return;
        // The screens move on by themselves while they can be seen, and wait after a choice.
        let visible = false;
        new IntersectionObserver((entries) => {
            visible = entries.at(-1).isIntersecting;
        }).observe(route);
        let since = performance.now();
        route.classList.add('runs');
        setInterval(() => {
            const now = performance.now();
            if (!visible || document.hidden || now - chosen < 9000) { since = now; return; }
            if (!route.classList.contains('runs')) { route.classList.add('runs'); since = now; }
            if (now - since < 4200) return;
            since = now;
            goTo((stop + 1) % stops.length);
        }, 200);
        if (matchMedia('(hover: hover)').matches) {
            hero.addEventListener('pointermove', (event) => {
                hero.style.setProperty('--mx', (event.clientX / innerWidth * 2 - 1).toFixed(3));
                hero.style.setProperty('--my', (event.clientY / innerHeight * 2 - 1).toFixed(3));
            });
        }
    }

    // ---------- Motion. Without it (or with reduced motion) everything is simply in place. ----------
    // The icons draw themselves: from nothing when their tile arrives, or simply finished with reduced motion.
    const glyphs = [...document.querySelectorAll('[data-glyph]')];
    const FINISHED = 10; // seconds; every drawing is done by then
    for (const glyph of glyphs) {
        glyph.pauseAnimations();
        glyph.setCurrentTime(still ? FINISHED : 0);
    }
    const drawn = new WeakMap();
    const draw = (tile) => {
        if (performance.now() - (drawn.get(tile) ?? -Infinity) < 2800) return; // let it finish first
        drawn.set(tile, performance.now());
        for (const glyph of tile.querySelectorAll('[data-glyph]')) {
            glyph.setCurrentTime(0);
            glyph.unpauseAnimations();
            glyph.classList.remove('plays');
            glyph.getBoundingClientRect(); // so the movement starts again too
            glyph.classList.add('plays');
        }
    };

    if (!still) {
        document.documentElement.classList.add('motion');
        const arrive = new IntersectionObserver((entries) => {
            for (const { isIntersecting, target } of entries) {
                if (!isIntersecting) continue;
                target.classList.add('seen');
                draw(target);
                arrive.unobserve(target);
            }
        }, { threshold: 0.35 });
        for (const part of document.querySelectorAll('.tile, .start ol')) arrive.observe(part);

        // Afterwards one tile at a time draws its icon again, while the tiles can be seen.
        const tiles = [...document.querySelectorAll('.tile')];
        if (tiles.length) {
            let inView = false;
            let turn = 0;
            new IntersectionObserver((entries) => { inView = entries.at(-1).isIntersecting; }).observe(tiles[0].parentElement);
            setInterval(() => {
                if (!inView || document.hidden) return;
                const tile = tiles[turn++ % tiles.length];
                if (tile.classList.contains('seen')) draw(tile);
            }, 2600);
            for (const tile of tiles) tile.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse' && tile.classList.contains('seen')) draw(tile); });
        }

        // How far each part has come up the window, from 0 at the bottom edge to 1 (--in), and past the top (--out).
        const parts = [...document.querySelectorAll('[data-scroll]')];
        const limit = (value) => Math.min(1, Math.max(0, value)).toFixed(3);
        let queued = false;
        const place = () => {
            queued = false;
            const boxes = parts.map((part) => part.getBoundingClientRect());
            parts.forEach((part, i) => {
                const { top, height } = boxes[i];
                part.style.setProperty('--in', limit((innerHeight - top) / (innerHeight * 0.35 + Math.min(height, innerHeight) * 0.5)));
                part.style.setProperty('--out', limit(-top / height));
            });
        };
        const queue = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(place);
        };
        addEventListener('scroll', queue, { passive: true });
        addEventListener('resize', queue);
        place();

        // Tiles and phones lean towards the mouse.
        if (matchMedia('(hover: hover)').matches) {
            for (const card of document.querySelectorAll('.tile, .phone')) {
                card.addEventListener('pointermove', (event) => {
                    const box = card.getBoundingClientRect();
                    card.style.setProperty('--lean-y', ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
                    card.style.setProperty('--lean-x', (0.5 - (event.clientY - box.top) / box.height).toFixed(3));
                });
                card.addEventListener('pointerleave', () => {
                    card.style.removeProperty('--lean-x');
                    card.style.removeProperty('--lean-y');
                });
            }
        }
    }

    // Start near the room or during idle time. Give the interactive demo a short wait before offering its flat plan.
    const raise = (stage, tables, tap, ready) => {
        if (!document.documentElement.classList.contains('will-3d')) return;
        const flat = (why) => {
            stage.classList.add('flat');
            console.info('3D is not available, showing the flat plan.', why);
        };
        let late = 0;
        const wait = new IntersectionObserver((entries) => {
            if (!entries.at(-1).isIntersecting) return;
            wait.disconnect();
            late = setTimeout(() => {
                if (tap) {
                    stage.classList.add('flat');
                } else {
                    late = -1;
                    flat('It took too long.');
                }
            }, tap ? 1500 : 6000);
        });
        wait.observe(stage);
        let retried = false;
        const retry = () => {
            if (!tap || retried) return;
            retried = true;
            setTimeout(load, 500);
        };
        const load = async () => {
            try {
                const { createRoom } = await import(stage.dataset.module);
                const room = await createRoom(stage, tables, tap, retried, (error) => {
                    ready(null);
                    flat(error);
                    retry();
                });
                if (late === -1) return room.leave();
                ready(room);
                room.reveal();
            } catch (error) {
                if (late !== -1) {
                    flat(error);
                    retry();
                }
            }
            wait.disconnect();
            clearTimeout(late);
        };
        let started = false;
        const start = () => {
            if (started) return;
            started = true;
            near.disconnect();
            load();
        };
        const near = new IntersectionObserver((entries) => { if (entries.at(-1).isIntersecting) start(); }, { rootMargin: '400px' });
        near.observe(stage);
        const quiet = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200));
        if (tap || document.readyState === 'complete') quiet();
        else addEventListener('load', quiet, { once: true });
    };

    // ---------- About us: one evening. Scrolling moves the clock, the light and the tables ----------
    const evening = document.querySelector('[data-evening]');
    if (evening) {
        const words = JSON.parse(evening.dataset.words);
        const sky = evening.querySelector('[data-sky]');
        const clock = evening.querySelector('[data-clock]');
        const tables = [...evening.querySelectorAll('[data-table]')];
        const hours = [...evening.querySelectorAll('[data-hour]')];
        const minutes = hours.map(({ dataset }) => dataset.hour.split(':').reduce((hour, minute) => hour * 60 + Number(minute)));
        let room = null;
        let shown = 0;
        const night = (time) => Math.min(1, Math.max(0, (time - minutes[0]) / 150));
        const show = (hour) => {
            if (hour === shown) return;
            shown = hour;
            hours[hour].dataset.tables.split(' ').forEach((state, i) => {
                if (tables[i].dataset.state === state) return;
                tables[i].dataset.state = state;
                tables[i].querySelector('[data-word]').textContent = words[state];
                room?.show(tables[i]);
            });
        };
        const tell = () => {
            // The line people read along: lower on a phone, where the room stays above the words.
            const line = innerHeight * (matchMedia('(max-width: 900px) and (orientation: portrait)').matches ? 0.74 : 0.5);
            const tops = hours.map((hour) => hour.firstElementChild.getBoundingClientRect().top);
            const last = Math.max(0, tops.findLastIndex((top) => top < line));
            const next = Math.min(last + 1, hours.length - 1);
            // The clock waits at each hour while it is being read, then runs to the next.
            const part = next === last ? 0 : Math.max(0, (line - tops[last]) / (tops[next] - tops[last]) - 0.45) / 0.55;
            const time = Math.round((minutes[last] + (minutes[next] - minutes[last]) * part) / 5) * 5;
            clock.textContent = `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
            sky.style.setProperty('--time', time);
            sky.style.setProperty('--night', night(time).toFixed(3));
            room?.dusk(night(time));
            hours.forEach((hour, i) => hour.classList.toggle('now', i === last));
            show(last);
        };
        addEventListener('scroll', () => requestAnimationFrame(tell), { passive: true });
        addEventListener('resize', tell);
        tell();
        raise(sky.querySelector('.room'), tables, false, (ready) => {
            room = ready;
            tables.forEach((table) => room?.show(table));
            tell();
        });
    }

    // ---------- Contact: one press sends one message ----------
    const slip = document.querySelector('[data-slip]');
    if (slip) {
        const button = slip.querySelector('button');
        slip.addEventListener('submit', () => { button.disabled = true; });
        addEventListener('pageshow', () => { button.disabled = false; });
        slip.querySelector('[aria-invalid]')?.focus({ preventScroll: true });
    }

    const demo = document.querySelector('[data-demo]');
    if (!demo) return;
    const words = JSON.parse(demo.dataset.words);
    const said = JSON.parse(demo.dataset.said);
    const line = demo.querySelector('[data-line]');
    const tables = [...demo.querySelectorAll('[data-table]')];
    // The states in the order of data-words; after the last one a unit is free again and its bill is paid.
    const cycle = Object.keys(words);
    const last = cycle.at(-1);
    const next = Object.fromEntries(cycle.map((state, i) => [state, cycle[(i + 1) % cycle.length]]));
    const bills = [1240, 1850, 2675, 930, 3120];
    const money = (cents) => [`$${(cents / 100).toFixed(2)}`, `${(Math.round(cents * demo.dataset.rate / 10000) * 100).toLocaleString('en-US')} ៛`];
    let paid = 0;
    let takings = 0;
    let room = null;

    // A number that has just changed hops.
    const hop = (element) => {
        if (!still) element.animate([{ transform: 'none' }, { transform: 'translateY(-7px) scale(1.12)', offset: 0.35 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    };
    let shown = 0;
    let counting = 0;
    const total = () => {
        const [from, began] = [shown, performance.now()];
        cancelAnimationFrame(counting);
        const tick = () => {
            const done = still ? 1 : Math.min(1, (performance.now() - began) / 700);
            shown = Math.round(from + (takings - from) * (1 - (1 - done) ** 3));
            [demo.querySelector('[data-usd]').textContent, demo.querySelector('[data-khr]').textContent] = money(shown);
            if (done < 1) counting = requestAnimationFrame(tick);
        };
        tick();
    };

    function serve(table) {
        const state = table.dataset.state;
        const values = { table: table.dataset.table };
        let phrase = said[next[state]];
        if (state === last) {
            const cents = bills[paid++ % bills.length];
            [values.usd, values.khr] = money(cents);
            phrase = said.paid;
            takings += cents;
            total();
        }
        table.dataset.state = next[state];
        table.querySelector('[data-word]').textContent = words[next[state]];
        for (const count of demo.querySelectorAll('[data-count]')) {
            const number = String(tables.filter((one) => one.dataset.state === count.dataset.count).length);
            if (count.textContent === number) continue;
            count.textContent = number;
            hop(count);
        }
        room?.show(table);
        line.textContent = phrase.replace(/:(\w+)/g, (_, key) => values[key]);
    }

    let touched = 0;
    demo.addEventListener('click', (event) => {
        const table = event.target.closest('[data-table]');
        if (!table) return;
        touched = Date.now();
        serve(table);
    });

    // The room carries on by itself until someone takes over, and only while it can be seen.
    if (still) return;
    let seen = false;
    let turn = 0;
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }).observe(demo);
    const order = [4, 6, 0, 1, 7, 2, 8, 3, 5];
    setInterval(() => {
        if (seen && !document.hidden && Date.now() - touched > 8000 && !demo.contains(document.activeElement)) serve(tables[order[turn++ % order.length]]);
    }, 2200);

    raise(demo.querySelector('.room'), tables, true, (ready) => {
        room = ready;
        tables.forEach((table) => room?.show(table)); // what changed while it was loading
    });
})();
