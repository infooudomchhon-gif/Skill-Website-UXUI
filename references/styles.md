# Styles and site.json

## Ready sets

| `--set` | Looks like | Good for | Sample business |
|---|---|---|---|
| `pos` | Dark, big shop-sign letters, tilted tablet | software, services, restaurants with their own system | `restaurant` |
| `cafe` | Green, friendly, full photo | cafés, small shops, salons | `cafe` |
| `clinic` | White, teal, calm | clinics, schools, offices | `clinic` |
| `hotel` | White, plum, elegant letters, photos around | hotels, spas, weddings, jewellery | `hotel` |
| `event` | Strong colour, giant words, full motion | events, festivals, launches | `restaurant` |
| `service` | White, green, stacking cards | any service, also without photos | `service` |
| `shop` | Warm, round letters, things all around | any shop, also without photos | `shop` |

Any flag after `--set` changes one part: `--hero 5 --foot 2 --motion calm`. `--trade` changes the sample business and nothing else: `--set event --trade hotel`.

## Look, colour, font, motion

- `look`: `bold` (dark and coloured sections) or `clean` (white and pale).
- `corner`: `round` or `sharp` (nearly square, more serious). `round` when left out.
- `tone`: `clay`, `teal`, `leaf`, `plum`, `ocean`, or your own four colours.
- `font`: all self-hosted, all with Khmer.
  - `sign` Koulen + Kantumruy Pro: hand-painted shop sign. Food, shops, POS.
  - `modern` Figtree + Noto Sans Khmer: neutral and clear. Clinics, offices, software.
  - `elegant` Noto Serif Khmer: quiet and refined. Hotels, weddings.
  - `friendly` Rubik + Dangrek + Battambang: round and warm. Cafés, children, schools.
  - `story` Noto Serif Khmer + Battambang: bookish and calm. Salons, craft shops, authors.
  - `heritage` Moul + Battambang: ceremonial Khmer letters. Festivals, culture. Only for short headlines.
  - `poster` Figtree + Koulen + Kantumruy Pro: heavy and loud. Gyms, events.
- `motion`: `calm` (things fade in), `lively` (tiles, cards and pictures move too), `full` (headlines arrive word by word, pages wipe). Phones and visitors who ask for less motion get less.

## Sections

| Flag | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| `nav` | seven styles, see below | | | | |
| `hero` | Tilted tablet that tells the story; needs four real screens | Full photo; needs one excellent wide photo | Giant words with pictures inside | Photos all around; needs six photos | Calm words and one picture |
| `features` | Colour tiles that show the fact | Big list, changing picture | Cards that stack | Three numbers that count up; needs no pictures, only true numbers | |
| `steps` | One step open at a time | Timeline that draws itself | Picture stays, words move | Numbered cards | |
| `products` | Photo grid with search; best from 8 products | Big names, picture follows the mouse; best up to 12 | Shelves you slide sideways, one per kind | | |
| `product` | Photos left, order panel stays | One item in the middle, giant name | | | |
| | `0`: no page for each product, the list says it all | | | | |
| `about` | Year by year (`years`) | Words light up as you read | A letter and the people (`people`) | | |
| `contact` | Details beside a form | Three big doors, no form | Map behind a small form | | |
| `foot` | Columns; best with many pages | Giant name | One quiet line; best for one page | Photo with a card | Curtain: big links under the page |

Navigation (`--nav`). 3 to 7 have no background at the top of the page; they change after 24 px of scrolling. The text there is white over a dark top and dark over a light one, by itself.

| `nav` | At the top | After scrolling |
|---|---|---|
| 1 Full bar | solid | lower, with a shadow |
| 2 Floating pill | white pill | closer to the edge |
| 3 Full-screen menu | logo and an outlined button | white and dark buttons; the menu always opens over the whole page |
| 4 Clear, then a white bar | clear | white bar, dark text, coloured button |
| 5 Logo in the middle | clear, links on both sides | bar in the brand colour, white text |
| 6 Leaves and returns | clear | hides going down, returns going up; a line shows how far down the page you are |
| 7 Shrinks into a pill | clear and wide | small dark pill |

With a clear bar (3 to 7), hero 2 needs a photo that is calm at the top. Own pages: a dark first section must be added to the `:has()` rule at the start of `css/03-nav.css`, or the links stay dark on it.

`features` and `steps` may be `0` to leave them out. `menu`, `gallery`, `hours` and `faq` on the home page are `true` or `false` (`--faq no`). `gallery` moves to its own page when `photos` is one of the pages. The map is a pin with the real address, never invented streets; a tap opens Google Maps. A picture of the real map may go in `photos.map`.

Good pairs: hero 1 with steps 1, hero 2 with features 1 or steps 2, hero 3 with features 3, hero 4 with steps 3, hero 5 with features 1. Avoid hero 4 with a gallery directly below it, and `foot 4` after `hero 2` with the same photo.

## site.json

- `pages`: `home` and any of `products`, `about`, `photos`, `contact`. `products` adds a page for each product, unless `choices.product` is `0`. A link to a page that is not there goes to the matching part of the home page; `build` prints where the buttons go.
- `langs`: the first one gets the plain names (`index.html`), the others a suffix (`index-km.html`). With two languages the other one stands beside the menu button on phones. Another language, such as `zh`: add its value beside `en` everywhere. The built-in fonts cover Latin and Khmer only.
- `url`: the final address. Needed for the share picture, `hreflang` and the sitemap.
- `business`: `type` is any schema.org type of business (`Restaurant`, `Store`, `HairSalon`, `MedicalClinic`, `EducationalOrganization`, `Hotel`; `LocalBusiness` when unsure); `telegram` is a user name; `map` a link (otherwise it searches for the address); `privacy` a link; `logo` a picture path, otherwise the first letter is drawn. Empty values remove their buttons.
- `business.book`: where the main button goes. `"contact"` (or nothing) is the contact page, `"tel"` starts a call, `"telegram"` opens the chat, an address with `https://` opens a booking page. Change the words of the button too: `button.book` in `text`.
- `business.formAction`: receives a POST with `name`, `contact`, `topic`, `message` and a hidden `website` box. Answer 2xx when saved; drop messages that fill `website`; add a rate limit on the server.
- `hours`: `days` 0 is Monday. "Open now" follows `business.timezone`. A closing time after midnight works.
- `money`: `rate` 0 hides the second currency.
- `kinds`: groups of products, each with its `choices`; `add` raises the price. `choices: []` for none. Optional: `unit`, shown beside the price ("a night", "a person"); `ready`, how long it takes; `"count": false`, which hides the quantity, for example for a visit to a doctor.
- `products`: may be a list of services. `price` is a number in main units, or words (`{ "en": "from $8", "km": "…" }`), or left out; only numbers are added up. An empty list hides the menu on the home page and its button; then take `products` out of `pages`. `kind` is the position in `kinds` from 0, `made` is what is in it. Optional `slug` names the page. Optional `was` is the old price, struck through beside `price`: a number or words. Optional `badge` is a word or two on the product: `{ "en": "New", "km": "ថ្មី" }`.
- `homeMenu`: ids shown on the home page. `bill`: ids and amounts on the sample receipt of features 1; without them it lists the first four of `homeMenu`.
- `photos`: `place` (hero 2, footer 4, share picture), `calm` (hero 5), `word1`–`2` (hero 3), `around1`–`6` (hero 4), `screen1`–`4` and `handset` (hero 1 and steps 1: 1280 × 800 and 546 × 1064), `step1`–`4`, `why1`–`4` (features 2 and 3), `about1`–`2`, `map` (your own picture of the map; without it a pin and the address).
- `text`: every sentence, under the name of its place: the section and its number, then what it is. `hero5.title` is the headline of hero 5, `step1.text` the first step, `button.book` the main button, `tile4.list` the small boxes on the fourth colour tile (separate them with commas), `tile5.number` the big number on the fifth, `count1.number` the first number of features 4. Names never change. An empty title takes away its `step1`–`4`, `reason1`–`4` or `faq1`–`4` (and an empty number its `count1`–`3`); more questions go in `faq5.question`, `faq5.answer` and so on. Sentences may hold simple tags; `{1}` and `{2}` in the headline of hero 3 are its two pictures. After a change of styles or pages, `build` adds the sentences that are new. Only sentences that are on the site are written here.

## Pictures and drawings

Any picture in `site.json` may be a path in `photos/` or a drawing: `draw:scissors`. The build draws it in the site's colours, on one of four backgrounds: neighbours differ by themselves, or choose one with `draw:scissors:0` to `:3`. `draw:scissors:wide` is a quiet pattern to stand behind words; `photos.place` always gets that one. Photos and drawings may be mixed, but not in one row. Names:

`scissors`, `comb`, `dryer`, `brush`, `drop`, `leaf`, `heart`, `tooth`, `dumbbell`, `book`, `pencil`, `school`, `chat`, `people`, `paper`, `phone`, `battery`, `plug`, `laptop`, `wrench`, `roller`, `car`, `bike`, `truck`, `key`, `bag`, `shirt`, `gift`, `box`, `ring`, `flower`, `cup`, `plate`, `cake`, `house`, `bed`, `sun`, `camera`, `music`, `paw`, `clock`, `calendar`, `star`, `shop`, `pin`, `shield`, `wallet`.

A picture left empty becomes a small drawn shop, and `build` names it. Leave `logo` empty instead of drawing one: the first letter is used. For another drawing see `edit.md`.

Photos: WebP, 1600 px wide for heroes, 1000 px for products, under 400 KB. `ffmpeg -i in.jpg -vf "scale='min(1600,iw)':-1" -quality 78 out.webp`
