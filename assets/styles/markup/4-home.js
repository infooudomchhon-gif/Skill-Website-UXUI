/* The rest of the home page. */
function homeParts({ T, t, p, lang, km, img, pic, icon, also, usd, khr, fixed, cents, cost, tag, pages, data, goods, kinds, name, phone, map, wall }) {
    // An emptied title takes its step, reason or question off the page.
    const kept = (key) => !data.text?.[key] || Object.values(data.text[key]).join('') !== '';
    const steps = [
        [
            t('step1.title', 'Choose a table', 'ជ្រើសរើសតុ'),
            t('step1.text', 'Tell us the time and how many people are coming.', 'ប្រាប់ម៉ោង និងចំនួនភ្ញៀវមកយើង។'),
            t('step1.time', '18:00', '18:00'),
            'free',
            'step1',
        ],
        [
            t('step2.title', 'Order together', 'កុម្ម៉ង់ជាមួយគ្នា'),
            t('step2.text', 'Everyone picks a dish. It all goes on one order.', 'ម្នាក់ៗរើសម្ហូបដែលចូលចិត្ត ហើយរួមក្នុងវិក្កយបត្រតែមួយ។'),
            t('step2.time', '18:10', '18:10'),
            'blue',
            'step2',
        ],
        [
            t('step3.title', 'We cook it fresh', 'យើងចម្អិនភ្លាមៗ'),
            t('step3.text', 'The kitchen starts when your order arrives.', 'ចុងភៅចាប់ផ្ដើមចម្អិន ពេលទទួលបានការកុម្ម៉ង់។'),
            t('step3.time', '18:15', '18:15'),
            'brand',
            'step3',
        ],
        [
            t('step4.title', 'Pay your way', 'បង់ប្រាក់តាមចិត្ត'),
            t('step4.text', 'Cash, card or KHQR, in dollars or riel.', 'សាច់ប្រាក់ កាត ឬ KHQR ជាដុល្លារ ឬរៀល។'),
            t('step4.time', '19:20', '19:20'),
            'violet',
            'step4',
        ],
    ].filter((_, i) => kept(`step${i + 1}.title`));
    const why = [
        [t('reason1.title', 'Lunch in fifteen minutes', 'អាហារថ្ងៃត្រង់ ១៥ នាទី'), t('reason1.text', 'Rice and noodle dishes for a short break.', 'បាយ និងមីសម្រាប់ពេលសម្រាកខ្លី។'), 'why1'],
        [t('reason2.title', 'Curry from scratch', 'ការីធ្វើដោយដៃ'), t('reason2.text', 'We pound our own spice paste every morning.', 'យើងបុកគ្រឿងដោយខ្លួនឯងរៀងរាល់ព្រឹក។'), 'why2'],
        [t('reason3.title', 'Coffee all day', 'កាហ្វេពេញមួយថ្ងៃ'), t('reason3.text', 'Strong, sweet and over plenty of ice.', 'ខាប់ ផ្អែម ជាមួយទឹកកកច្រើន។'), 'why3'],
        [
            t('reason4.title', 'Room for the family', 'កន្លែងសម្រាប់គ្រួសារ'),
            t('reason4.text', 'Tables for two, and one long table for twelve.', 'មានតុសម្រាប់ ២ នាក់ និងតុវែងសម្រាប់ ១២ នាក់។'),
            'why4',
        ],
    ].filter((_, i) => kept(`reason${i + 1}.title`));
    // Four questions, and as many more as site.json has: "faq5.question", "faq5.answer" …
    const more = [];
    for (let n = 5; data.text?.[`faq${n}.question`]; n++) more.push([t(`faq${n}.question`, '', ''), t(`faq${n}.answer`, '', '')]);
    const food = data.homeMenu.map((id) => goods.find((x) => x.id === id)).filter(Boolean),
        kindsHere = kinds.map((k, i) => [i, p(k.name)]).filter(([i]) => food.some((x) => x.kind === i));
    const days = Array.from({ length: 7 }, (_, d) => [
        // Chrome has no Khmer weekday names, so they are written here.
        km ? ['ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍', 'អាទិត្យ'][d] : new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + d))),
        data.hours.find((x) => x.days.includes(d)),
    ]);
    // Without a sample receipt the first things of the home menu are listed, and without those a photo is shown.
    const paid = data.bill.map(([id, n]) => [goods.find((x) => x.id === id), n]).filter(([x]) => x),
        bill = paid.length ? paid : food.slice(0, 4).map((x) => [x, 1]),
        total = paid.length > 0 && bill.every(([x]) => fixed(x)) && bill.reduce((s, [x, n]) => s + cents(x) * n, 0);
    const shots = (ks) => ks.map((k, i) => `<div class="shot${i ? '' : ' on'}">${img(k)}</div>`).join('');
    return [
        ['features', 1, T('Colour tiles', 'ប្រអប់ពណ៌'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('features1.title', 'Made for how people eat here', 'ធ្វើឡើងតាមរបៀបដែលយើងញ៉ាំ')}</h2>
                <div class="tiles">
                    <div class="tile tall rv" style="--t:var(--ink)">
                        <div>
                            <h3>${t('tile1.title', 'One bill, two currencies', 'វិក្កយបត្រមួយ រូបិយប័ណ្ណពីរ')}</h3>
                            <p>${t('tile1.text', 'Pay in dollars, riel, or some of each.', 'បង់ជាដុល្លារ រៀល ឬទាំងពីរ។')}</p>
                        </div>
                        ${bill.length ? `<div class="bill"><b>${name}</b>
                            <dl>${bill.map(([x, n]) => `<dt>${p(x.name)}${n > 1 ? ` × ${n}` : ''}</dt><dd>${fixed(x) ? usd(cents(x) * n) : cost(x)}</dd>`).join('')}</dl>
                            ${total ? `<dl class="sum"><dt>${t('tile1.total', 'Total', 'សរុប')}</dt><dd>${usd(total)}</dd>${khr(total) && `<dd class="kh">${khr(total)}</dd>`}</dl>` : ''}
                        </div>` : `<div class="shot">${img('why1')}</div>`}
                    </div>
                    <div class="tile rv" style="--i:1;--t:var(--tint);--tc:var(--ink)">
                        <p class="two" aria-hidden="true"><span>${t('tile2.word1', 'អាហារ', 'អាហារ')}</span><span style="--k:1">${t('tile2.word2', 'Food', 'Food')}</span></p>
                        <div>
                            <h3>${t('tile2.title', 'A menu in two languages', 'មុខម្ហូបពីរភាសា')}</h3>
                            <p>${t('tile2.text', 'Khmer and English, side by side.', 'ខ្មែរ និងអង់គ្លេស ទន្ទឹមគ្នា។')}</p>
                        </div>
                    </div>
                    <div class="tile rv" style="--i:2;--t:var(--blue)">
                        <div class="chat" aria-hidden="true">
                            <p>${t('tile3.question', 'A table for six tonight?', 'មានតុ ៦ នាក់យប់នេះទេ?')}</p>
                            <p style="--k:1">${t('tile3.answer', 'Yes, 7 pm is free.', 'មាន ម៉ោង ៧ នៅទំនេរ។')}</p>
                        </div>
                        <div>
                            <h3>${t('tile3.title', 'Book in Telegram', 'កក់តាម Telegram')}</h3>
                            <p>${t('tile3.text', 'Send a message and we answer.', 'ផ្ញើសារមក យើងនឹងឆ្លើយតប។')}</p>
                        </div>
                    </div>
                    <div class="tile rv" style="--i:1;--t:var(--free)">
                        <div class="board${t('tile4.list', 'T2, T5, T9', 'T2, T5, T9').split(',').some((x) => x.trim().length > 3) ? ' long' : ''}" aria-hidden="true">${t('tile4.list', 'T2, T5, T9', 'T2, T5, T9')
                            .split(',')
                            .map((x, i) => `<b style="--k:${i}">${x.trim()}</b>`)
                            .join('')}</div>
                        <div>
                            <h3>${t('tile4.title', 'See which tables are free', 'មើលតុដែលទំនេរ')}</h3>
                            <p>${t('tile4.text', 'Know before you leave home.', 'ដឹងមុនពេលចេញពីផ្ទះ។')}</p>
                        </div>
                    </div>
                    <div class="tile rv" style="--i:2;--t:var(--brand)">
                        <p class="num${data.text?.['tile5.number']?.[lang]?.length > 5 ? ' long' : ''}">${t('tile5.number', '12', '12')}</p>
                        <div>
                            <h3>${t('tile5.title', 'One long table', 'តុវែងមួយ')}</h3>
                            <p>${t('tile5.text', 'Seats for the whole family.', 'កន្លែងសម្រាប់គ្រួសារទាំងមូល។')}</p>
                        </div>
                    </div>
                    <div class="tile wide rv" style="--t:var(--tint);--tc:var(--ink)">
                        <div>
                            <h3>${t('tile6.title', 'Open seven days', 'បើកទាំង ៧ ថ្ងៃ')}</h3>
                            <p>${t('tile6.text', 'Holidays too. We post any change on Telegram.', 'រួមទាំងថ្ងៃបុណ្យ។ យើងជូនដំណឹងតាម Telegram ពេលមានការប្ដូរ។')}</p>
                        </div>
                        <div class="week" aria-hidden="true">${days.map(([, open], k) => `<i style="--k:${k}"${open ? '' : ' class="shut"'}></i>`).join('')}</div>
                    </div>
                </div>
            </div>`,
        ],
        ['features', 2, T('Big list, changing picture', 'បញ្ជីធំ រូបប្ដូរតាម'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('features2.title', 'Why people come back', 'ហេតុអ្វីភ្ញៀវត្រឡប់មកវិញ')}</h2>
                <div class="pick" data-swap>
                    <ul>${why.map(([n, d], i) => `<li class="rv" style="--i:${i}"><button aria-pressed="${!i}"><span class="num">${n}</span><span>${d}</span></button></li>`).join('')}</ul>
                    <div class="stack">${shots(why.map((w) => w[2]))}</div>
                </div>
            </div>`,
        ],
        ['features', 3, T('Cards that stack as you scroll', 'កាតត្រួតគ្នាពេលរំកិល'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('features3.title', 'Three reasons to visit', 'មូលហេតុបីដែលគួរមក')}</h2>
                <div class="deck">${why
                    .slice(0, 3)
                    .map(
                        ([n, d, p], i) => `<article class="card" style="--i:${i};--t:var(--${['brand', 'ink', 'violet'][i]})">
                        <div>
                            <h3>${n}</h3>
                            <p>${d}</p>
                        </div>${img(p)}
                    </article>`,
                    )
                    .join('')}</div>
            </div>`,
        ],
        ['features', 4, T('Numbers that count up', 'លេខរាប់ឡើង'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('features4.title', 'In numbers', 'គិតជាលេខ')}</h2>
                <ul class="counts">${[
                    [t('count1.number', '7', '៧'), t('count1.text', 'days a week we are open', 'ថ្ងៃក្នុងមួយសប្ដាហ៍ យើងបើក')],
                    [t('count2.number', '20', '២០'), t('count2.text', 'minutes until a take-away is ready', 'នាទី ម្ហូបខ្ចប់រួចរាល់')],
                    [t('count3.number', '12', '១២'), t('count3.text', 'seats at our longest table', 'កៅអីនៅតុវែងបំផុត')],
                ]
                    .filter((_, i) => kept(`count${i + 1}.number`))
                    .map(([n, d], i) => `<li class="rv" style="--i:${i}"><b class="num" data-count>${n}</b><p>${d}</p></li>`)
                    .join('')}</ul>
            </div>`,
        ],
        ['steps', 1, T('One step open at a time', 'បើកម្ដងមួយជំហាន'), 'pad quiet',
            `<div class="in">
                <h2 class="words rv">${t('steps1.title', 'Four steps, one evening', 'បួនជំហាន ក្នុងមួយល្ងាច')}</h2>
                <div class="acc" data-swap>
                    <div>${steps
                        .map(
                            ([n, d, , c], i) => `<details name="acc${km}" style="--c:var(--${c})" ${i ? '' : 'open'}><summary>${n}</summary>
                            <p>${d}</p>
                        </details>`,
                        )
                        .join('')}</div>
                    <div class="stack">${shots(steps.map((s) => s[4].replace('step', 'screen')))}</div>
                </div>
            </div>`,
        ],
        ['steps', 2, T('Timeline that draws itself', 'បន្ទាត់ពេលវេលាគូរខ្លួនឯង'), 'pad loud',
            `<div class="in">
                <h2 class="words rv">${t('steps2.title', 'How your evening goes', 'ល្ងាចរបស់អ្នកជាមួយយើង')}</h2>
                <ol class="line" data-in>${steps
                    .map(
                        ([n, d, h], i) => `<li class="rv" style="--i:${i}"><time>${h}</time>
                        <h3>${n}</h3>
                        <p>${d}</p>
                    </li>`,
                    )
                    .join('')}</ol>
            </div>`,
        ],
        ['steps', 3, T('Picture stays, words move', 'រូបនៅនឹង អក្សររំកិល'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('steps3.title', 'From hello to the last coffee', 'ពីស្វាគមន៍ ដល់ពេលលាគ្នា')}</h2>
                <div class="walk" data-swap>
                    <div class="stack">${shots(steps.map((s) => s[4]))}</div>
                    <ol>${steps
                        .map(
                            ([n, d], i) => `<li class="${i ? '' : 'now'}">
                            <div>
                                <p class="num">${n}</p>
                                <p class="say" style="margin-top:12px">${d}</p>
                            </div>
                        </li>`,
                        )
                        .join('')}</ol>
                </div>
            </div>`,
        ],
        ['steps', 4, T('Numbered cards', 'កាតមានលេខ'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('steps4.title', 'Four easy steps', 'ជំហានងាយៗទាំងបួន')}</h2>
                <ol class="cards4" style="--n:${steps.length}">${steps
                    .map(
                        ([n, d], i) => `<li class="rv" style="--i:${i}"><b aria-hidden="true">${km ? '១២៣៤'[i] : i + 1}</b>
                        <h3>${n}</h3>
                        <p>${d}</p>
                    </li>`,
                    )
                    .join('')}</ol>
            </div>`,
        ],
        ['menu', 0, T('Menu with prices', 'មុខម្ហូប និងតម្លៃ'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('menu.title', 'What we cook', 'មុខម្ហូបរបស់យើង')}</h2>
                ${kindsHere.length > 1 ? `<div class="tabs"><button data-tab="-1" aria-pressed="true">${t('menu.all', 'Everything', 'ទាំងអស់')}</button>${kindsHere.map(([i, n]) => `<button data-tab="${i}" aria-pressed="false">${n}</button>`).join('')}</div>` : ''}
                <ul class="food">${food
                    .map(
                        (x, i) => `<li class="rv" style="--i:${i % 2}" data-kind="${x.kind}">
                        <div class="shot">${pic(x.photo)}</div>
                        <h3>${p(x.name)}${also(x)}</h3>${tag(x, (fixed(x) ? [khr(cents(x)), p(kinds[x.kind]?.unit)] : [])
                            .filter(Boolean)
                            .map((small) => `<small>${small}</small>`)
                            .join(''))}
                    </li>`,
                    )
                    .join('')}</ul>
                ${pages.includes('products') ? `<p class="rv" style="margin-top:22px"><a class="lnk" href="#products">${t('menu.more', 'See the whole menu', 'មើលមុខម្ហូបទាំងអស់')}&nbsp;${icon('go')}</a></p>` : ''}
            </div>`,
        ],
        ['gallery', 0, T('Photo gallery', 'វិចិត្រសាលរូបភាព'), 'pad quiet',
            `<div class="in">
                <h2 class="words rv">${t('gallery.title', 'From our kitchen', 'ពីផ្ទះបាយរបស់យើង')}</h2>
                <div class="wall">${wall}</div>
            </div>
            <dialog class="look"><button class="x" data-close aria-label="${t('label.close', 'Close', 'បិទ')}">×</button><img alt=""></dialog>`,
        ],
        ['hours', 0, T('Hours and location', 'ម៉ោងបើក និងទីតាំង'), 'pad loud',
            `<div class="in where">
                <div>
                    <h2 class="words rv">${t('hours.title', 'Come and eat', 'អញ្ជើញមកញ៉ាំ')}</h2>
                    <p class="now" data-hours="${days.map(([, x]) => (x ? x.open + '-' + x.close : '')).join()}" data-zone="${data.business.timezone}" data-shut="${t('hours.closed-now', 'Closed now', 'បិទហើយ')}" hidden><i></i><span>${t('hours.open-now', 'Open now', 'កំពុងបើក')}</span></p>
                    <dl>${days.map(([d, x]) => `<dt>${d}</dt><dd>${x ? `${x.open} – ${x.close}` : t('hours.closed', 'Closed', 'បិទ')}</dd>`).join('')}</dl>
                    <div class="acts"><a class="b" href="tel:">${t('button.call-us', 'Call us', 'ទូរស័ព្ទ')}</a><a class="b q" href="map:">${t('button.open-map', 'Open the map', 'បើកផែនទី')}</a></div>
                </div>${map}
            </div>`,
        ],
        ['faq', 0, T('Questions and answers', 'សំណួរ និងចម្លើយ'), 'pad',
            `<div class="in faq">
                <h2 class="words rv">${t('faq.title', 'Good to know', 'គួរដឹង')}</h2>
                <div>${[
                    [
                        t('faq1.question', 'Do I need to book?', 'តើត្រូវកក់មុនទេ?'),
                        t('faq1.answer', 'Not at lunch. For dinner on a weekend, book a day ahead.', 'ពេលថ្ងៃត្រង់មិនចាំបាច់ទេ។ ល្ងាចចុងសប្ដាហ៍ សូមកក់មុនមួយថ្ងៃ។'),
                    ],
                    [
                        t('faq2.question', 'Is there parking?', 'មានកន្លែងចតរថយន្តទេ?'),
                        t('faq2.answer', 'Yes, behind the building. It is free for guests.', 'មាន នៅខាងក្រោយអគារ ហើយឥតគិតថ្លៃសម្រាប់ភ្ញៀវ។'),
                    ],
                    [
                        t('faq3.question', 'Do you have vegetarian dishes?', 'មានម្ហូបបួសទេ?'),
                        t('faq3.answer', 'Yes. Ask us and we will cook most dishes without meat.', 'មាន។ ប្រាប់យើង យើងអាចចម្អិនម្ហូបភាគច្រើនដោយគ្មានសាច់។'),
                    ],
                    [t('faq4.question', 'Can I pay in riel?', 'បង់ជារៀលបានទេ?'), t('faq4.answer', 'Yes. The bill shows both dollars and riel.', 'បាន។ វិក្កយបត្របង្ហាញទាំងដុល្លារ និងរៀល។')],
                    ...more,
                ]
                    .filter((_, i) => kept(`faq${i + 1}.question`))
                    .map(
                        ([q, a], i) => `<details class="rv" style="--i:${i}" ${i ? '' : 'open'}><summary>${q}</summary>
                        <p>${a}</p>
                    </details>`,
                    )
                    .join('')}</div>
            </div>`,
        ],
        ['end', 0, T('Last call and phone bar', 'ផ្នែកចុងក្រោយ និងរបារទូរស័ព្ទ'), 'pad',
            `<div class="in">
                <h2 class="words rv">${t('end.title', 'See you tonight?', 'ជួបគ្នាយប់នេះទេ?')}</h2>
                <p class="say rv" style="--i:1">${t('end.text', 'Send a message and we keep a table for you.', 'ផ្ញើសារមក យើងនឹងទុកតុជូនអ្នក។')}</p>
                <div class="acts rv" style="--i:2"><a class="b" href="tg:">Telegram</a><a class="b q" href="tel:">${phone}</a></div>
            </div>`,
        ],
    ];
}
