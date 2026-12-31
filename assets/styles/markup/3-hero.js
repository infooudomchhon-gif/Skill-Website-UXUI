/* The first screen of the home page. */
function hero({ T, t, img, src, book, acts }) {
    // A photo of hero 4: name, width, left, top, how far it follows the mouse, shape.
    const ring = ([key, width, left, top, move, shape], index) =>
        `<div class="shot" style="--w:${width}%;--l:${left}%;--t:${top}%;--d:${move};--a:${shape};--k:${index}"><img src="${src(key)}" alt=""></div>`;
    return [
        ['hero', 1, T('Tilted tablet that tells the story', 'ថេប្លេតផ្អៀង ដែលនិទានរឿង'), 'loud',
            `<div class="in">
                <div>
                    <h1 class="words rv">${t('hero1.title', 'Your table is ready when you are', 'តុរបស់អ្នករង់ចាំជានិច្ច')}</h1>
                    <p class="say rv" style="--i:1">${t('hero1.text', 'Book in a minute. Follow your order from the table to the kitchen and back.', 'កក់តុតែមួយនាទី ហើយតាមដានម្ហូបពីតុទៅផ្ទះបាយ រហូតដល់មកវិញ។')}</p>${acts}
                </div>
                <div class="scene">
                    <div class="rig">
                        <div class="tab">${[1, 2, 3, 4].map((n) => `<img src="${src('screen' + n)}" alt="" class="${n < 2 ? 'on' : ''}">`).join('')}</div>
                        <div class="hand">${img('handset')}</div>
                        <p class="note"></p>
                    </div>
                </div>
                <div class="route">${[
                    ['Free', 'ទំនេរ', 'free'],
                    ['Seated', 'មានភ្ញៀវ', 'blue'],
                    ['Cooking', 'កំពុងចម្អិន', 'brand'],
                    ['Bill', 'គិតលុយ', 'violet'],
                ]
                    .map(([e, k, c], i) => `<button style="--c:var(--${c})" aria-pressed="${!i}">${t(`hero1.step${i + 1}`, e, k)}</button>`)
                    .join('')}</div>
            </div>`,
        ],
        ['hero', 2, T('Full photo', 'រូបថតពេញ'), '',
            `<div class="pic">${img('place')}</div>
            <div class="in">
                <h1 class="words rv">${t('hero2.title', 'Dinner tastes better by the river', 'អាហារល្ងាចក្បែរទន្លេ')}</h1>
                <div class="rv" style="--i:1">
                    <p class="say" style="margin-top:20px">${t('hero2.text', 'Khmer home cooking, cold drinks and a long table for the whole family.', 'ម្ហូបខ្មែរបែបផ្ទះ ភេសជ្ជៈត្រជាក់ និងតុវែងសម្រាប់គ្រួសារទាំងមូល។')}</p>
                    <div class="acts"><a class="b" href="#contact">${book}</a><a class="b q" href="#products">${t('button.products', 'See the menu', 'មើលមុខម្ហូប')}</a></div>
                </div>
                <dl class="facts rv" style="--i:2">
                    <div><dt>${t('hero2.fact1', 'Open', 'បើក')}</dt><dd>${t('hero2.fact1-value', 'Every day', 'រាល់ថ្ងៃ')}</dd></div>
                    <div><dt>${t('hero2.fact2', 'Seats', 'កន្លែងអង្គុយ')}</dt><dd>${t('hero2.fact2-value', '48 inside', '៤៨ កន្លែង')}</dd></div>
                    <div><dt>${t('hero2.fact3', 'Pay in', 'បង់ជា')}</dt><dd>${t('hero2.fact3-value', '$ or ៛', '$ ឬ ៛')}</dd></div>
                </dl>
            </div>`,
        ],
        ['hero', 3, T('Giant words with pictures inside', 'អក្សរធំ មានរូបនៅក្នុង'), '',
            `<div class="in">
                <h1 class="words rv">${t('hero3.title', 'Eat {1} slowly, stay {2} longer', 'ញ៉ាំ {1} យឺតៗ អង្គុយ {2} យូរៗ').replace('{1}', img('word1')).replace('{2}', img('word2'))}</h1>
                <div class="foot rv" style="--i:2">
                    <p class="say">${t('hero3.text', 'A small kitchen, a big table and nowhere else to be.', 'ផ្ទះបាយតូច តុធំ និងពេលវេលាសម្រាប់គ្នា។')}</p>
                    <div class="acts"><a class="b" href="#contact">${book}</a><a class="b q" href="#products">${t('button.products', 'See the menu', 'មើលមុខម្ហូប')}</a></div>
                </div>
            </div>`,
        ],
        ['hero', 4, T('Photos all around', 'រូបភាពជុំវិញ'), '',
            `<div class="in">
                <div class="ring">
                    <div class="strip">${[
                        ['around1', 17, 3, 8, 14, 1],
                        ['around2', 14, 26, 3, 24, 1.2],
                        ['around3', 15, 80, 6, 18, 0.82],
                    ]
                        .map((r, i) => ring(r, i))
                        .join('')}</div>
                </div>
                <div class="mid">
                    <h1 class="words rv">${t('hero4.title', 'Everything we love to eat', 'ម្ហូបទាំងអស់ដែលយើងស្រលាញ់')}</h1>
                    <p class="say rv" style="--i:1">${t('hero4.text', 'Twelve dishes, cooked the way our families cook them.', 'ម្ហូប ១២ មុខ ចម្អិនតាមរបៀបគ្រួសារយើង។')}</p>${acts}
                </div>
                <div class="ring">
                    <div class="strip">${[
                        ['around4', 15, 6, 58, 20, 0.85],
                        ['around5', 13, 74, 70, 26, 1.15],
                        ['around6', 13, 27, 78, 12, 1.25],
                    ]
                        .map((r, i) => ring(r, i + 3))
                        .join('')}</div>
                </div>
            </div>`,
        ],
        ['hero', 5, T('Calm words and one picture', 'អក្សរស្ងប់ និងរូបមួយ'), '',
            `<div class="in">
                <div>
                    <h1 class="words rv">${t('hero5.title', 'Good food, without the noise', 'អាហារឆ្ងាញ់ ក្នុងបរិយាកាសស្ងប់')}</h1>
                    <p class="say rv" style="--i:1">${t('hero5.text', 'Twelve quiet tables. Reserve one, and take your time.', 'តុស្ងប់ស្ងាត់ ១២។ កក់មួយ ហើយសម្រាកតាមសម្រួល។')}</p>${acts}
                </div>
                <div class="shot open zoom rv" data-in>${img('calm')}</div>
            </div>`,
        ],
    ];
}
