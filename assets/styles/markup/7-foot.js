/* Footers. */
function footers({ T, t, lang, icon, logo, links, list, name, phone, addr, hours }) {
    const legal = `<span>© ${new Date().getFullYear()} ${name}</span>`;
    const small = `
        <div class="legal">
            ${legal}<nav aria-label="${t('label.legal', 'Legal', 'ច្បាប់')}"><a href="privacy:">${t('label.privacy', 'Privacy', 'ឯកជនភាព')}</a><a href="fb:">Facebook</a><a href="tg:">Telegram</a></nav>
        </div>`;
    return [
        ['foot', 1, T('Columns', 'ជួរឈរ'), '',
            `<footer class="in">
                <div class="cols">
                    <div>${logo}<p>${t('footer.text', 'Khmer home cooking by the river. Everyone is welcome.', 'ម្ហូបខ្មែរបែបផ្ទះ ក្បែរទន្លេ។ ស្វាគមន៍ទាំងអស់គ្នា។')}</p></div>
                    <nav aria-label="${t('label.pages', 'Pages', 'ទំព័រ')}">
                        <h3>${t('label.pages', 'Pages', 'ទំព័រ')}</h3>
                        <ul>${links.map(([h, n]) => `<li><a href="#${h}">${n}</a></li>`).join('')}</ul>
                    </nav>
                    <div>
                        <h3>${t('footer.hours', 'Hours', 'ម៉ោងបើក')}</h3>
                        <ul>${hours.map((h) => `<li>${h}</li>`).join('')}</ul>
                    </div>
                    <div>
                        <h3>${t('nav.contact', 'Contact', 'ទំនាក់ទំនង')}</h3>
                        <ul>
                            <li><a href="tg:">Telegram</a></li>
                            <li><a href="tel:">${phone}</a></li>
                            <li>${addr}</li>
                        </ul>
                    </div>
                </div>${small}
            </footer>`,
        ],
        ['foot', 2, T('Giant name', 'ឈ្មោះធំពេញទទឹង'), '',
            `<footer class="in">
                <div class="mid">
                    <p class="say">${addr}<br>${phone}</p>
                    <nav aria-label="${t('label.pages', 'Pages', 'ទំព័រ')}">${list}</nav>
                </div>${small}<p class="giant rv">${letters(name, lang)
                    .map((letter, i) => `<span style="--k:${i}">${letter === ' ' ? '&nbsp;' : letter}</span>`)
                    .join('')}</p>
            </footer>`,
        ],
        ['foot', 3, T('One quiet line', 'មួយបន្ទាត់ស្ងប់ៗ'), '',
            `<footer class="in">${logo}<nav aria-label="${t('label.pages', 'Pages', 'ទំព័រ')}">${list}</nav>
                <div class="soc">${[
                    ['tg', 'Telegram', 'tg:'],
                    ['fb', 'Facebook', 'fb:'],
                    ['call', t('button.call', 'Call', 'ទូរស័ព្ទ'), 'tel:'],
                ]
                    .map(([i, n, to]) => `<a href="${to}" aria-label="${n}">${icon(i)}</a>`)
                    .join('')}</div>${legal}
            </footer>`,
        ],
        ['foot', 4, T('Photo with a card', 'រូបថត មានកាតពីលើ'), '',
            `<footer class="in">
                <div class="cardx rv">
                    <h2>${t('foot4.title', 'We will keep a seat', 'យើងទុកកៅអីជូនអ្នក')}</h2>
                    <p>${addr}<br>${hours.join('<br>')}</p>
                    <div><a class="b" href="#contact">${t('button.book', 'Book a table', 'កក់តុ')}</a></div>
                </div>${small}
            </footer>`,
        ],
        ['foot', 5, T('Curtain: big links hidden under the page', 'វាំងនន៖ តំណធំៗលាក់ក្រោមទំព័រ'), '',
            `<footer class="in">
                <nav class="go" aria-label="${t('label.pages', 'Pages', 'ទំព័រ')}">${links.map(([h, n]) => `<a href="#${h}">${n}${icon('go')}</a>`).join('')}</nav>
                <div class="rt">
                    <p>${addr}<br>${hours.join('<br>')}</p>
                    <div><a class="b" href="tg:">Telegram</a></div>
                </div>${small}
            </footer>`,
        ],
    ];
}
