# Changing the skill

Everything a visitor sees comes from `assets/styles/`:

| Where | What |
|---|---|
| `markup/2-nav.js` … `7-foot.js` | The HTML of each style, one entry per style. `1-shared.js` explains the format and holds what several styles use. |
| `markup/8-drawings.js` | The drawings behind `draw:name`. |
| `css/01-base.css` … `14-finished-sites.css` | The look. The file names match the parts of a page; later files win. |
| `css/15-preview-only.css` | The labels in the preview. Finished sites leave it out. |
| `live.js` | Everything that moves or reacts: scroll, counters, forms, "open now". |
| `trades/*.json` | The sample businesses: facts, products, people, photos and sentences. |
| `sample/<trade>/` | Their pictures. |
| `sets.json` | The ready-made sets. |
| `choices.json` | Look, corners, colours, fonts and motion: their names and the font families. |
| `preview/` | The panel around the preview (`shell.html`) and the page inside it (`stage.js`). |

The scripts read these folders, so a style, a business, a colour or a font is written down once: a new file in `trades/` is a new business, and a new number in `markup/` is a new style in the preview and in `make-site.mjs`.

After any change:

```
node scripts/test.mjs --browser
node scripts/build-preview.mjs
```

## Find the code of a style

The class is the first letter of the part and the number for the home page (`h2` is hero 2, `f3` features 3, `s1` steps 1), and the whole word for the rest (`nav4`, `products2`, `product1`, `about3`, `contact1`, `foot5`). Search for that class in `css/`, and for `['hero', 2` in `markup/`.

## Change a colour, size or radius

The variables at the top of `css/01-base.css` hold the colours, letters, spacing and corners of every look and tone. Change them there, not in a section. Corners: `--round` is the size of big pictures and cards, `--corner` multiplies all smaller corners (0 is square, 1 as designed), `--pill` is for fully round buttons and labels. `--shadow` is the shadow under every card, photo and big button (none as designed; the list of what takes it is at the end of the file). In a new rule write `border-radius: calc(12px * var(--corner))`, so that sharp corners work there too.

## Add a colour or a font

- Colour: a `[data-tone="…"]` block with four values in `css/01-base.css`, its name in `choices.json`, and the lists and counts in `references/styles.md` and `SKILL.md` (the test names what is missing).
- Font: the files and `@font-face` rules in `fonts/`, with their licence; the name and the `families` in `choices.json` (headline first); a `[data-font="…"]` block in `css/01-base.css`, and one for `:lang(km)`, with the size and line height. Look at a long Khmer headline before you keep it. To change one website only, use `choices.tone` in its `site.json`.

## Add a style

Example: a sixth hero.

1. In `markup/3-hero.js`, copy the entry nearest to what you want and paste it as the last one:

   ```js
   ['hero', 6, T('Words over a line of photos', 'អក្សរពីលើជួររូបភាព'), '',
       `<div class="in">
           <h1 class="words rv">${t('hero6.title', 'Food worth the walk', 'ម្ហូបដែលគួរដើរមករក')}</h1>${acts}
       </div>
       <div class="row6">${img('around1')}${img('around2')}${img('around3')}</div>`],
   ```

   `t('hero6.title', 'English', 'Khmer')` is a sentence the client can change, under that name in `site.json`. Use the section, its number and what it is; the same name twice is the same sentence twice. `T(…)` is only the name in the preview. `img('place')` is a picture from `photos`. `class="rv"` makes it arrive while scrolling.
2. In `css/04-hero.css`, add its rules, each starting with `.h6`. Use the variables, `cqi` instead of `vw`, and check 320 px.
3. A dark first section also goes in the `:has()` rule at the top of `css/03-nav.css`, so that a clear navigation bar gets white letters.
4. Movement: `references/motion.md`. Most of it is CSS on `.seen`. Movement that needs JavaScript goes in `live.js`: call it where `.seen` is set, do nothing when `still` is true or `data-motion` is `calm`, and leave the finished state in the HTML. `countUp` is an example.
5. The counts ("41 section styles") in `SKILL.md` and `README.md`, and the table in `references/styles.md`. The test names what does not match.
6. Look at it, in one business and with any other choice: `node scripts/test.mjs --look steps=4,trade=gym,tone=ocean` builds that site, checks it in Chrome and prints where the pictures are.
7. The words in the markup belong to the sample restaurant. A sentence about food needs its own words in the other files of `trades/`, under `text` and the same name.

## Add a drawing

In `markup/8-drawings.js`, add a line to `DRAWINGS`: a name and the inside of a 24 × 24 SVG made of lines only, without `fill` or colours. It then works as `draw:name` everywhere.

## Add a field to a product

- Words: in `markup/5-products.js`, read it with `p(x.field)` and write nothing when it is empty, as `badge` does.
- Money: a number or words. `worth(x.field)` in `markup/1-shared.js` writes both; never format a price anywhere else. `tag(x)` is the price in every list and on the home page, `price()` in `5-products.js` the one on the product page. `was` is an example.
- A price on the product page changes with the choices and the amount. That happens in `sum()` in `live.js`, so a second price needs a line there too, as `data-was` has.
- Then put it on one product of a sample business, so that the tests build it, and describe it in `references/styles.md` under `products`.

## Add a sample business

1. Copy the closest file in `trades/`, for example `service.json` to `salon.json`. Its name is the value for `--trade`.
2. Change `tradeName` (the button in the preview, English and Khmer), `business`, `hours`, `kinds`, `products`, `years`, `people` and every sentence in `text`.
3. Put its pictures in `sample/salon/` as WebP: products 640 px wide, `place` 1000 px or more. Use pictures you may pass on, and note their source in `sample/SOURCES.md`. Or use drawings only, as `service.json` does; then there is no folder.
4. Optional: a set for it in `sets.json`, so that it stands among the ready-made ones.
5. `node scripts/test.mjs` names every missing picture, language and product, and every sentence that still talks about food. `node scripts/test.mjs --same salon` lists the sentences that are still word for word those of another business: read each one.
6. The name in the table under `--trade` in `SKILL.md`. The test names it when it is missing.
