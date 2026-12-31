/* About us, contact and photos. */
function pages_({ T, t, p, lang, km, img, pic, icon, data, phone, map, wall, addr, hours, h1, say }) {
    const topics = [t('form.topic1', 'Book a table', 'កក់តុ'), t('form.topic2', 'Big party', 'ពិធីជប់លៀង'), t('form.topic3', 'A question', 'សួរព័ត៌មាន')];
    const form = () => `
        <form class="f" novalidate method="post">
            <fieldset class="opts">
                <legend>${t('form.topic', 'What is it about?', 'អំពីអ្វី?')}</legend>
                <div class="chips">${topics.map((topic, i) => `
                    <label><input type="radio" name="topic" value="${topic}" ${i ? '' : 'checked'}>${topic}</label>`).join('')}
                </div>
            </fieldset>
            <div class="duo">
                <label>${t('form.name', 'Your name', 'ឈ្មោះ')}<input name="name" required autocomplete="name"></label>
                <label>${t('form.contact', 'Phone or Telegram', 'ទូរស័ព្ទ ឬ Telegram')}<input name="contact" required autocomplete="tel"></label>
            </div>
            <label>${t('form.message', 'Message', 'សារ')}<textarea name="message" placeholder="${t('form.example', 'Saturday at 7 pm, six people', 'ថ្ងៃសៅរ៍ ម៉ោង ៧ ល្ងាច ៦ នាក់')}"></textarea></label>
            <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="b">${t('form.send', 'Send message', 'ផ្ញើសារ')}</button>
        </form>`;
    const values = [
        [t('promise1.title', 'Cook it today', 'ចម្អិនថ្ងៃនេះ'), t('promise1.text', 'We shop in the morning and cook what we bought.', 'យើងទិញម្ហូបពេលព្រឹក ហើយចម្អិនក្នុងថ្ងៃតែម្ដង។')],
        [t('promise2.title', 'Keep it fair', 'តម្លៃសមរម្យ'), t('promise2.text', 'One menu and one price for everyone.', 'ម៉ឺនុយតែមួយ តម្លៃតែមួយ សម្រាប់អ្នកទាំងអស់គ្នា។')],
        [t('promise3.title', 'Remember names', 'ចងចាំឈ្មោះ'), t('promise3.text', 'Come twice and we know how you like your coffee.', 'មកពីរដង យើងចាំកាហ្វេដែលអ្នកចូលចិត្ត។')],
    ];
    const way = (to, name, title, note) => `
        <li>
            <a href="${to}">${icon(name)}<span><b>${title}</b><small>${note}</small></span></a>
        </li>`;
    const ways = `
        <ul class="ways">
            ${way('tg:', 'tg', 'Telegram', t('contact1.telegram', 'The quickest way', 'លឿនបំផុត'))}
            ${way('tel:', 'call', phone, t('contact1.call', 'While we are open', 'ពេលយើងបើក'))}
            ${way('map:', 'pin', addr, t('button.open-map', 'Open the map', 'បើកផែនទី'))}
            <li>
                <div>${icon('time')}<span>${hours.join('<br>')}</span></div>
            </li>
        </ul>`;
    return [
        ['about', 1, T('Year by year, the line grows', 'ពីមួយឆ្នាំទៅមួយឆ្នាំ បន្ទាត់រីកឡើង'), 'pad top',
            `<div class="in">${h1('about1.title', 'From one cart to one long table', 'ពីរទេះមួយ ដល់តុវែងមួយ')}${say('about1.text', 'Ten years by the same river.', 'ដប់ឆ្នាំ ក្បែរទន្លេដដែល។')}<ol class="years" data-in="line">${data.years
                .map(
                    ({ year: y, title, text, photo }) => `<li>
                        <div class="rv"><time>${y}</time>
                            <h3>${p(title)}</h3>
                            <p>${p(text)}</p>
                        </div>
                        <div class="shot rv open zoom" style="--i:1" data-in>${pic(photo)}</div>
                    </li>`,
                )
                .join('')}</ol></div>`,
        ],
        ['about', 2, T('Words light up as you read', 'អក្សរភ្លឺតាមការអាន'), 'pad top',
            `<div class="in">
                ${h1('about2.title', 'About us', 'អំពីយើង')}
                <p class="lit" data-in="read">${t('about2.text', 'We started with one pot of soup and a borrowed cart. Ten years later the pot is bigger, the river is the same, and we still taste everything before you do.', 'យើងចាប់ផ្ដើមពីឆ្នាំងស៊ុបមួយ និងរទេះខ្ចីគេ។ ដប់ឆ្នាំក្រោយមក ឆ្នាំងធំជាងមុន ទន្លេនៅដដែល ហើយយើងនៅតែភ្លក់ម្ហូបមុនលើកជូនអ្នក។')}</p>
                <div class="pair" data-in>
                    <div class="shot">${img('about1')}</div>
                    <div class="shot">${img('about2')}</div>
                </div>
                <ul class="three">${values
                    .map(
                        ([n, d], i) => `<li class="rv" style="--i:${i}">
                        <h3>${n}</h3>
                        <p>${d}</p>
                    </li>`,
                    )
                    .join('')}</ul>
            </div>`,
        ],
        ['about', 3, T('A letter and the people', 'លិខិតមួយ និងក្រុមការងារ'), 'pad top quiet',
            `<div class="in">${h1('about3.title', 'Hello from the kitchen', 'សួស្ដីពីផ្ទះបាយ')}<div class="letter">
                    <div class="shot zoom" data-in>${img('about1')}</div>
                    <div class="sheet rv">
                        <p>${t('about3.greeting', 'Dear guest,', 'ជូនចំពោះភ្ញៀវជាទីគោរព')}</p>
                        <p>${t('about3.text1', 'My mother cooked for anyone who came to the door. She never asked who they were, only whether they had eaten.', 'ម្ដាយខ្ញុំចម្អិនម្ហូបជូនអ្នកណាក៏ដោយដែលមកដល់ផ្ទះ។ គាត់មិនសួរថាជានរណាទេ គាត់សួរតែថាញ៉ាំបាយហើយឬនៅ។')}</p>
                        <p>${t('about3.text2', 'This restaurant is her kitchen with more chairs. Come hungry.', 'ភោជនីយដ្ឋាននេះជាផ្ទះបាយរបស់គាត់ ដែលមានកៅអីច្រើនជាងមុន។ អញ្ជើញមកពេលឃ្លាន។')}</p>
                        <p class="sign">${p(data.people[0]?.name)}</p>
                    </div>
                </div>
                <h2 class="crewt">${t('about3.people', 'Who you will meet', 'អ្នកដែលអ្នកនឹងជួប')}</h2>
                <ul class="crew">${data.people.map(({ name: who, role, color }, i) => `<li class="rv" style="--i:${i}"><i style="--t:var(--${color})" aria-hidden="true">${letters(p(who), lang)[0]}</i><span><b>${p(who)}</b><small>${p(role)}</small></span></li>`).join('')}</ul>
            </div>`,
        ],
        ['contact', 1, T('Details beside a form', 'ព័ត៌មាន ក្បែរទម្រង់សារ'), 'pad top',
            `<div class="in talk">
                <div>${h1('contact1.title', 'Talk to us', 'និយាយជាមួយយើង')}
                    ${say('contact1.text', 'Book a table, plan a party or just ask.', 'កក់តុ រៀបពិធី ឬសួរព័ត៌មាន។')}
                    ${ways}</div>
                <div class="panel rv" style="--i:2">${form()}</div>
            </div>`,
        ],
        ['contact', 2, T('Three big doors', 'ទ្វារធំបី'), 'pad top',
            `<div class="in">${h1('contact2.title', 'How would you like to reach us?', 'ចង់ទាក់ទងយើងតាមណា?')}<div class="doors">${[
                ['tg', 'Telegram', t('contact2.telegram', 'Write any time', 'សរសេរពេលណាក៏បាន'), 'blue', 'tg:'],
                ['call', t('contact2.call', 'Call', 'ទូរស័ព្ទ'), phone, 'brand', 'tel:'],
                ['pin', t('contact2.visit', 'Visit', 'មកលេង'), addr, 'free', 'map:'],
            ]
                .map(
                    ([ic, n, d, c, to], i) =>
                        `<a class="rv" style="--i:${i};--t:var(--${c})" href="${to}">${icon(ic)}<span><span class="num">${n}</span>${d}</span></a>`,
                )
                .join('')}</div>
                <p class="doorsay rv">${hours.map((row) => `<span>${icon('time')}${row}</span>`).join('')}</p>
            </div>`,
        ],
        ['contact', 3, T('Map behind a small form', 'ផែនទីពេញ មានទម្រង់ពីលើ'), 'pad top',
            `${map.replace(' rv', '')}<div class="in">
                <div class="panel rv">
                    <h1>${t('contact3.title', 'Find us, or write', 'មករកយើង ឬសរសេរមក')}</h1>
                    <p class="say">${addr}</p>${form()}
                </div>
            </div>`,
        ],
        ['photos', 1, T('Photo page', 'ទំព័ររូបភាព'), 'pad top',
            `<div class="in">${h1('photos.title', 'Photos', 'រូបភាព')}<div class="wall">${wall}</div></div>
            <dialog class="look"><button class="x" data-close aria-label="${t('label.close', 'Close', 'បិទ')}">×</button><img alt=""></dialog>`,
        ],
    ];
}
