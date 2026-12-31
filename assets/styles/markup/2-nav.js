/* Navigation. live.js puts .on on the header after scrolling; the colours are in css/03-nav.css. */
function navigation({ T, t, logo, nav, other, links, book, quick, burger, full }) {
    const half = Math.ceil((links.length + (other ? 2 : 0)) / 2);
    const some = (label, list, c, end = '') =>
        list.length || end ? `<nav aria-label="${label}" class="${c}">${list.map(([h, n]) => `<a href="#${h}">${n}</a>`).join('')}${end}</nav>` : '';
    return [
        ['nav', 1, T('Full bar', 'របារពេញ'), '',
            `<header>
                <div class="in row">${logo}${nav}${quick}<a class="b" href="#contact">${book}</a>${burger}</div>
            </header>${full}`,
        ],
        ['nav', 2, T('Floating pill', 'របារអណ្ដែត'), '',
            `<header>
                <div class="row">${logo}${nav}${quick}<a class="b" href="#contact">${book}</a>${burger}</div>
            </header>${full}`,
        ],
        ['nav', 3, T('Full-screen menu', 'ម៉ឺនុយពេញអេក្រង់'), '',
            `<header>
                <div class="row">${logo}${quick}<button class="menu open" style="width:auto;display:flex" data-menu>${t('button.menu', 'Menu', 'ម៉ឺនុយ')}<span class="menu" aria-hidden="true"><i></i></span></button></div>
            </header>${full}`,
        ],
        ['nav', 4, T('Clear, then a white bar', 'ថ្លាលើរូប រួចចេញផ្ទៃស'), '',
            `<header>
                <div class="in row">${logo}${nav}${quick}<a class="b" href="#contact">${book}</a>${burger}</div>
            </header>${full}`,
        ],
        ['nav', 5, T('Clear with the logo in the middle, then your colour', 'ឡូហ្គោកណ្ដាល ថ្លា រួចចេញពណ៌ហាង'), '',
            `<header>
                <div class="in row">${burger}${some(t('label.sections', 'Sections', 'ផ្នែក'), links.slice(0, half), 'lead')}${logo}<div class="rest">${some(t('label.sections-more', 'More sections', 'ផ្នែកផ្សេងទៀត'), links.slice(half), '', other)}${quick}<a class="b" href="#contact">${book}</a></div></div>
            </header>${full}`,
        ],
        ['nav', 6, T('Clear, leaves going down, returns going up', 'ថ្លា លាក់ពេលចុះ ចេញវិញពេលឡើង'), '',
            `<header>
                <div class="in row">${logo}${nav}${quick}<a class="b" href="#contact">${book}</a>${burger}</div>
            </header>${full}`,
        ],
        ['nav', 7, T('Clear and wide, then a small dark pill', 'ថ្លា និងធំ រួចរួញជារបារមូលងងឹត'), '',
            `<header>
                <div class="row">${logo}${nav}${quick}<a class="b" href="#contact">${book}</a>${burger}</div>
            </header>${full}`,
        ],
    ];
}
