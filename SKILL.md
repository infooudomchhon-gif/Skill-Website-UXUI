---
name: cudev-uxui-website
description: Plan and build a modern, animated public website with the client - talk first, ask how many pages they want (1, 3, 5 or a list), let them choose styles from a one-file live preview, then generate real, responsive HTML pages. Has 41 section styles (navigation, hero, features, steps, products, product detail, about, contact, footers), 7 font sets, 5 colour sets, 3 motion levels, sample content for a restaurant, café, clinic, hotel and gym plus neutral content for any service or shop, 47 drawings for clients without photos, Khmer and English typography, a 3D restaurant starter and a page checker. Use it whenever someone wants a website, landing page, home, product, About or Contact page, a better hero, navigation or footer, more animation or 3D on a site, a style preview to choose from, or says "modern website" or "like my restaurant website", for any trade, even if they do not name this skill. Not for dashboards, admin screens or CRUD forms.
---

# CuDev UX/UI website

Clean, modern, animated websites for real businesses. The work has two halves: **agree with the client first**, then build from parts that are already tested on phones, tablets and wide screens.

## 1. Talk first

Do not write code yet. Look at what is already known (messages, files, an old site) and never ask for that again. Ask the rest **one or two questions at a time**, in the client's language, with choices they can answer in a word:

1. What is the business, and who should come to the site?
2. What should a visitor do there: book, order, call, write, or visit? This decides where the main button goes (`business.book`).
3. **How many pages?** Always ask this if it was not said.
   - **1 page**: everything on one long page. Cheapest to keep up to date; good for one shop or an event. It has no contact form: people call, write on Telegram or open the map. With a form, take `--pages home,contact`.
   - **3 pages**: Home, Products, Contact. Good for most shops.
   - **5 pages**: Home, Products, About us, Photos, Contact. Good when people want to know who you are.
   - **Choose**: any list of those, or others you add by hand.
   - Say this too: Products adds one more page for each product or service. If they want exactly 3 or 5 pages, build with `--product 0`.
4. Bold (dark, big colour) or Clean (white, calm)?
5. Do they have a logo, brand colours and good photos? Photos should be at least 1200 px wide. No photos is fine: see step 3.
6. Which languages?

Then give them `assets/preview.html`, one file that works offline. It shows every style live, in both languages and at phone, tablet and computer size. They pick, press **Copy my choices** and send you the text. Under **Business** they can switch between several kinds, two of them neutral, to see the styles with content like theirs. If they would rather have you choose, start from the ready set nearest to their trade and say why.

Finish with a short plan: pages, styles, headline, main button, what is still missing. **Wait for a yes.** If the user is not there to answer, choose sensible defaults, say which, and go on.

## 2. Choose the route

- **Style builder** (most sites): `scripts/make-site.mjs`, described below.
- **Story starter**: `assets/starter/`, a complete restaurant POS site with a 3D room visitors can tap. Take it when the client sells software or a service with clear stages, or asks for 3D. Read `references/story.md`.

An existing Laravel, Next or other project: generate the site beside it, then move the markup into its templates and keep class names and `data-` attributes, because the CSS and JavaScript depend on them.

## 3. Build

Needs Node 22 or newer (18 is enough to build, 22 to check) and no packages.

```
node <skill>/scripts/make-site.mjs new <folder> --pages 3 --langs en,km --choices "<text from Copy my choices>"
node <skill>/scripts/make-site.mjs new <folder> --pages 3 --product 0 --set clinic --trade service --tone leaf --foot 2
node <skill>/scripts/make-site.mjs build <folder>
```

A set brings its own sample business; `--trade` changes it:

| `--trade` | For |
|---|---|
| `service` | Anything done for people: salon, school, repair, cleaning, office. Neutral words, drawings, no photos needed |
| `shop` | Anything that is sold: clothes, phones, books, flowers. Neutral words, drawings, no photos needed |
| `restaurant`, `cafe`, `clinic`, `hotel`, `gym` | That trade or one very near to it (dentist, bakery, guest house, dance class) |

When unsure, take `service` or `shop`: their sentences are short and true for most businesses, so fewer have to be rewritten.

`new` writes `<folder>/site.json` with every fact, sentence and picture, and a first version of the site in `<folder>/dist`. Then:

1. **Replace the sample in `site.json`.** It is an invented business. Fill in `business`, `hours`, `money`, `kinds`, `products`, `photos`, `gallery`, and `years` or `people` for About. `text` holds every sentence on the site under the name of its place, such as `hero5.title`, `button.book` or `faq2.answer`: leave the name, change the value in **every** language. Read every value: a sentence about the wrong trade is the mistake clients notice first. The labels in the navigation are `nav.*`: keep them short, and right for the pages you chose. The words of the About page tell the client's own story, so show them to the client before the site goes online. To drop a question, a step or a reason, empty its title; to add a question, write `faq5.question` and `faq5.answer`.
2. Put pictures in `<folder>/photos` and write their path, such as `photos/shop.webp`, in place of `sample/…`. **No photo yet?** Write `draw:` and a name, such as `draw:scissors` or `draw:book`, and the build draws it in the colours of the site. Drawings are honest and may go online; swap in photos one by one later. The 47 names are in `references/styles.md`.
3. **A fact the client did not give is left out, not guessed.** No prices: remove `price` from the products, or write words such as `{ "en": "from $8", "km": "…" }`. No list of services at all: leave `products` out of the pages and empty the list. Bookings by phone only: `business.book` is `"tel"`.
4. Run `build`. It prints where every button on the home page goes, and what is **still sample** or missing. It counts only what a visitor can see, and lists the longer sentences: work until none of those is left. It also names sentences that were changed in one language only. Among the short ones, labels such as "Contact" and "Close" can stay.
5. Brand colours: replace `choices.tone` with `{ "brand": "#…", "deep": "#…", "accent": "#…", "tint": "#…" }` (main, darker, lighter for dark backgrounds, very pale). The build warns when white text on `brand` is hard to read.
6. Do lasting changes in `site.json`. `build` refuses to overwrite pages that were changed by hand; once you must change the HTML itself, stop using `build` for that site.

`references/styles.md` lists every style, when it fits, and all fields of `site.json`. `references/motion.md` explains how motion is wired; read it before adding any.

## 4. Check

```
node <skill>/scripts/check.mjs <folder>/dist --page all --out shots
```

Needs Chrome or Edge. It opens the pages at eight sizes from 320 to 1920 px, and with reduced motion, and reports sideways scrolling, script errors, text that vanishes into its background, broken pictures, files from other sites, heavy pages and small buttons. It takes one to three minutes for a few pages; with many pages, name a few with `--page index.html,products.html`. It writes the pictures to `--out`, counted from the folder you run it in, for the first page at every size and for the others at 1440 and 390 px. The browser profile goes to the temporary folder of the system and is removed again; set `TEMP` (Windows) or `TMPDIR` when only another folder may be written to. Then **look at the pictures yourself**: the script cannot judge taste.

## Rules that keep it good

- **Only true claims.** No invented customers, ratings, numbers, prices, team members or years. Leave out what is unknown and tell the client. Never publish the sample.
- **One loud thing per screenful.** Do not mix two heroes or put a full-motion hero above full-motion tiles.
- **Plain words.** Short sentences a busy person understands; the headline under eight words.
- **Solid colour.** No decorative gradients, glass cards, glowing blobs or purple-to-blue anything.
- **Khmer needs its own numbers.** Letters stack above and below the line, so headlines use a taller line and a smaller size, never letter-spacing, never tight `overflow: hidden`. All font sets have this built in. Write Khmer as Khmer, and say so when no Khmer reader has checked it.
- **Works for everyone.** Readable without JavaScript and with reduced motion, real links and buttons, 44 px targets on phones, nothing loaded from other sites.
- **Honest forms.** The contact form says "thank you" only after a real answer from `business.formAction`. Without it, it opens Telegram; without both, it says it is not connected. "Add to order" sends the order to Telegram; it is not a shop with payment.

## Other skills

If they are installed, `brainstorming` helps with an unclear idea, `ui-ux-pro-max` with forms and app screens, `stageshow` with animated product demos, and the `threejs-*` skills with new 3D scenes. This skill works without them.

## Files

- `assets/preview.html`: every style in one file, to send to a client.
- `assets/styles/`: the source: `markup/` and `css/` in numbered files, `trades/` (the sample businesses), `sets.json`, `live.js`. Read `references/edit.md` before changing or adding a style or a business.
- `assets/starter/`: the 3D story starter.
- `scripts/`: `make-site.mjs` and `check.mjs` for a website; `build-preview.mjs` and `test.mjs` after a change to the skill itself.
- `references/`: `styles.md`, `edit.md`, `motion.md`, `story.md`, `sections.md` (parts of the starter), `room-3d.md`.
- `README.md`: installing, licences and credits.
