/* The product list and the page of one product. */
function products({ T, t, p, pic, icon, also, usd, khr, fixed, cents, cost, tag, old, goods, kinds, item, detail, h1 }) {
    const g = goods.find((x) => x.id === item) ?? goods[0];
    if (!g) return [];
    // The kinds that have something in them.
    const here = kinds.filter((k, n) => goods.some((x) => x.kind === n));
    // Without a page of its own a product is not a link, and its description stands in the list.
    const go = (x, cls, body) => (detail ? `<a class="${cls}" href="#product" data-item="${x.id}">${body}</a>` : `<div class="${cls} flat">${body}</div>`);
    const more = (x) => (detail || !x.about ? '' : `<small class="more">${p(x.about)}</small>`);
    // "badge" is a word or two on a product, such as "New".
    const badge = (x) => (p(x.badge) ? `<em class="badge">${p(x.badge)}</em>` : '');
    const card = (x) =>
        go(x, 'item', `<div class="shot">${pic(x.photo)}</div><div class="cap"><h3>${badge(x)}${p(x.name)}${also(x)}${more(x)}</h3>${tag(x)}</div>`);
    const kind = kinds[g.kind] ?? {},
        unit = p(kind.unit);
    const extra = (value) => Math.round((value.add ?? 0) * 100);
    const choices = (style) =>
        (kind.choices ?? [])
            .map(
                (choice, n) => `
                    <fieldset class="opts">
                        <legend>${p(choice.name)}</legend>
                        <div class="chips">${choice.values.map((value, i) => `
                            <label><input type="radio" name="c${style}${n}" value="${p(value.name)}" data-add="${extra(value)}" ${i ? '' : 'checked'}>${p(value.name)}${value.add ? ` +${usd(extra(value))}` : ''}</label>`).join('')}
                        </div>
                    </fieldset>`,
            )
            .join('');
    // "count": false in a kind hides the quantity, for example for a visit to a doctor.
    const count = `
        <div class="qty">
            <button type="button" data-q="-1" aria-label="${t('label.less', 'One less', 'បន្ថយ')}">−</button>
            <output>1</output>
            <button type="button" data-q="1" aria-label="${t('label.more', 'One more', 'បន្ថែម')}">+</button>
        </div>`;
    const qty = `
        <div class="order">
            ${kind.count === false ? '<output hidden>1</output>' : count}
            <button class="b" data-order>${t('button.order', 'Add to order', 'កុម្ម៉ង់')}</button>
        </div>`;
    const price = (cls) =>
        !fixed(g) ? cost(g) && `<p class="price ${cls}">${old(g)}${cost(g)}</p>` : `<p class="price ${cls}">${old(g)}<span data-usd>${usd(cents(g))}</span>${unit && `<small class="unit">${unit}</small>`}<small data-khr>${khr(cents(g))}</small></p>`;
    const back = `<a class="lnk back" href="#products">${icon('back')}&nbsp;${t('product.back', 'All dishes', 'មុខម្ហូបទាំងអស់')}</a>`;
    const like = goods
        .filter((x) => x !== g)
        .sort((a, b) => (b.kind === g.kind) - (a.kind === g.kind))
        .slice(0, 4);

    return [
        ['products', 1, T('Photo grid with search', 'ក្រឡារូបភាព មានស្វែងរក'), 'pad top',
            `<div class="in">${h1('products1.title', 'Everything on the menu', 'មុខម្ហូបទាំងអស់')}<div class="find rv" style="--i:1">
                    <div class="tabs">${here.length < 2 ? '' : [t('products.all', 'All', 'ទាំងអស់'), ...here.map((k) => p(k.name))].map((n, i) => `<button data-kind="${i ? kinds.indexOf(here[i - 1]) : -1}" aria-pressed="${!i}">${n}</button>`).join('')}</div>${goods.length < 6 ? '' : `<input type="search" data-find placeholder="${t('products.search', 'Find a dish', 'រកម្ហូប')}" aria-label="${t('products.search', 'Find a dish', 'រកម្ហូប')}">`}
                </div>
                <ul class="goods">${goods
                    .map(
                        (x, i) =>
                            `<li class="rv" style="--i:${i % 4}" data-k="${x.kind}" data-s="${Object.values(
                                typeof x.name === 'object' ? x.name : [x.name],
                            )
                                .join(' ')
                                .toLowerCase()
                                .replace(/"/g, '')}">${card(x)}</li>`,
                    )
                    .join(
                        '',
                    )}
                    <li class="askli rv">
                        <a class="ask" href="#contact">${icon('chat')}<span><b>${t('products.help', 'Cannot decide?', 'មិនដឹងរើសអ្វី?')}</b><br>${t('products.help-text', 'Tell us what you like. We will choose.', 'ប្រាប់យើងថាចូលចិត្តអ្វី យើងរើសជូន។')}</span></a>
                    </li>
                </ul>
                <p class="none say" hidden>${t('products.none', 'No dish with that name.', 'រកមិនឃើញម្ហូបនេះទេ។')}</p>
            </div>`,
        ],
        ['products', 2, T('Big names, picture follows the mouse', 'ឈ្មោះធំៗ រូបរត់តាម mouse'), 'pad top',
            `<div class="in">${h1('products2.title', 'Pick by name', 'រើសតាមឈ្មោះ')}<ul class="rows">${goods.map((x, i) => `<li class="rv" style="--i:${i % 5}">${go(x, '', `<div class="shot">${pic(x.photo)}</div><span>${badge(x)}<span class="num">${p(x.name)}</span>${also(x)}${more(x)}</span>${tag(x)}`)}</li>`).join('')}<li class="peek" aria-hidden="true"><img alt=""></li></ul></div>`,
        ],
        ['products', 3, T('Shelves you slide sideways', 'ធ្នើររំកិលទៅចំហៀង'), 'pad top',
            `<div class="in">${h1('products3.title', 'Take your time choosing', 'រើសតាមសម្រួល')}</div>${here
                .map(
                    (k) => `<div class="shelf">
                <div class="in hd">
                    <h2>${p(k.name)}</h2>
                    <div class="arrows"><button data-roll="-1" aria-label="${t('label.back', 'Back', 'ថយ')}">${icon('back')}</button><button data-roll="1" aria-label="${t('label.next', 'Next', 'បន្ទាប់')}">${icon('go')}</button></div>
                </div>
                <ul class="slide" tabindex="-1">${goods
                    .filter((x) => kinds[x.kind] === k)
                    .map(
                        (x, i) =>
                            `<li class="rv" style="--i:${i}">${go(
                                x,
                                '',
                                `${pic(x.photo)}<span class="cap">
                            <h3>${badge(x)}${p(x.name)}${also(x)}${more(x)}</h3>${tag(x)}
                        </span>`,
                            )}</li>`,
                    )
                    .join('')}</ul>
            </div>`,
                )
                .join('')}`,
        ],
        ['product', 1, T('Photos left, order panel stays', 'រូបខាងឆ្វេង ផ្ទាំងកុម្ម៉ង់នៅនឹង'), 'pad top',
            `<div class="in">${back}<div class="buy" data-buy="${fixed(g) ? cents(g) : ''}" data-name="${p(g.name)}">
                    <div>
                        <div class="shot big" data-v="0">${pic(g.photo, p(g.name)).replace('<img', '<img data-big')}</div>
                        <div class="thumbs">${[t('product.photo1', 'Whole dish', 'ម្ហូបពេញ'), t('product.photo2', 'Close up', 'មើលជិត'), t('product.photo3', 'The room', 'បន្ទប់')].map((n, i) => `<button data-view="${i}" aria-pressed="${!i}" aria-label="${n}">${pic(i < 2 ? g.photo : 'place')}</button>`).join('')}</div>
                    </div>
                    <div class="side">
                        ${badge(g)}<h1>${p(g.name)}</h1>
                        <p class="also">${also(g).replace(/<\/?small/g, (m) => m.replace('small', 'span'))}</p>${price('')}<p class="say" style="margin-top:12px;font-size:18px">${p(g.about)}</p>${choices(1)}${qty}<div class="facts2">
                            <details open><summary>${t('product.made', 'What is in it', 'គ្រឿងផ្សំ')}</summary>
                                <p>${p(g.made)}</p>
                            </details>
                            <details><summary>${t('product.note', 'Take away', 'ខ្ចប់យកទៅផ្ទះ')}</summary>
                                <p>${t('product.note-text', 'Ready in about twenty minutes. Pay when you pick it up.', 'រួចក្នុងប្រហែល ២០ នាទី។ បង់ប្រាក់ពេលមកយក។')}</p>
                            </details>
                        </div>
                    </div>
                </div>
                ${like.length ? `<div class="also2">
                    <h2>${t('product.more', 'Good with this', 'ញ៉ាំជាមួយគ្នា')}</h2>
                    <ul class="goods cut">${like.map((x, i) => `<li class="rv" style="--i:${i}">${card(x)}</li>`).join('')}</ul>
                </div>` : ''}
            </div>`,
        ],
        ['product', 2, T('One plate in the middle, giant name', 'ចានមួយនៅកណ្ដាល ឈ្មោះធំ'), 'pad top',
            `<div class="in">${back}<h1 class="words rv">${p(g.name)}</h1>${p(g.badge) ? `<div class="mid">${badge(g)}</div>` : ''}
                <div class="plate" data-buy="${fixed(g) ? cents(g) : ''}" data-name="${p(g.name)}">
                    <div class="l">
                        <p class="also">${also(g).replace(/<\/?small/g, (m) => m.replace('small', 'span'))}</p>
                        <p class="say" style="margin-top:8px;color:inherit">${p(g.about)}</p>${price('')}
                    </div>
                    <div class="dish" data-in>${pic(g.photo, p(g.name)).replace('<img', '<img data-big')}</div>
                    <div class="r">
                        <div>${choices(2)}</div>${qty}
                    </div>
                </div>
                <div class="strip3">
                    ${p(g.made) && `<div>
                        <h3>${t('product.made', 'What is in it', 'គ្រឿងផ្សំ')}</h3>
                        <p>${p(g.made)}</p>
                    </div>`}
                    ${p(kind.ready) && `<div>
                        <h3>${t('product.ready', 'Ready in', 'រួចក្នុង')}</h3>
                        <p>${p(kind.ready)}</p>
                    </div>`}
                    <div>
                        <h3>${t('product.note', 'Take away', 'ខ្ចប់យកទៅផ្ទះ')}</h3>
                        <p>${t('product.note-short', 'Yes. Pay when you pick it up.', 'បាន។ បង់ប្រាក់ពេលមកយក។')}</p>
                    </div>
                </div>
            </div>`,
        ],
    ];
}
