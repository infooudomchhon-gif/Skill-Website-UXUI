# The story starter

`assets/starter/` is a complete public site for a restaurant POS: Home, About and Contact, in English and Khmer, with a 3D room visitors can tap. Agree the plan with the client first, as in `SKILL.md`.

## The one idea

**Pick one thing the customer cares about, follow it from start to finish, and let its states colour the whole page.**

On the restaurant site it is a table: Free, Seated, Cooking, Bill. The hero plays those four states on the real screens, the demo lets visitors push a table through them, the steps explain them, and the same green, orange, blue and purple mean the same thing everywhere, including inside the product. That is why the page feels designed rather than decorated. A page that copies the colours and the tilt but has no such thread looks like a template.

## Workflow

1. **Learn the product.** Read its code, screens and texts. Find what is true: real features, real names, how it is paid for. Ask only for what you cannot find and need (contact details, logo).
2. **Write the story plan** before any code, in a few lines, and show it if the user is there to react:
   - the *thing* and its 3 to 5 states in order, each with a word of one or two syllables and a colour;
   - the headline: the promise in under eight words, using the thing ("Every table, from hello to paid");
   - the demo: what a tap does, and what number goes up when a round is finished;
   - the tiles: 4 to 6 facts that matter to *these* customers, each with a small picture of the fact;
   - who uses it, if different people see different screens.
3. **Copy the starter** into the project and look at it running before you change it. In Laravel, Next or another framework, keep the class names and data attributes and move the markup into the framework's templates.
   ```
   python -m http.server 8080 --directory <skill>/assets/starter
   ```
4. **Set the tokens** (next section), then replace the content section by section. `references/sections.md` has each section's job, markup rules and what to swap.
5. **Replace every sample.** The starter's name, texts, prices, contact details and pictures belong to an example restaurant. Use the new product's own screens, taken from demo data and never from a real customer's records.
6. **Motion** comes with the starter. Read `references/motion.md` before adding or changing any. Read `references/room-3d.md` only if the page keeps or gets a 3D scene.
7. **Check** with the script, then look at the pictures yourself and fix what a strict designer would circle:
   ```
   node <skill>/scripts/check.mjs <site folder or URL> --out shots
   ```
   It opens eight screen sizes and reduced motion, and reports sideways scrolling, script errors, files from other sites, broken images, unset colour variables and targets too small to press. It cannot judge taste; the pictures are for that.

## Tokens

All at the top of `css/site.css`. An existing brand wins over these defaults: change the values, keep the roles.

| Role | Default | Rule |
|---|---|---|
| `--ink` to `--ink-4`, `--ink-rgb`, `--shade` | `#1c1b19` and lighter | Warm near-black for dark sections, devices and text. Tint them all towards the brand together; avoid pure black. |
| `--paper`, `--quiet`, `--line` | white, warm grey | Quiet sections between the loud ones. |
| `--brand` | `#c2410c` | Buttons and the few words that matter. White text on it must reach 4.5:1. |
| `--accent`, `--accent-soft` | `#fb923c`, `#fdba74` | The brand made light enough for dark backgrounds: progress line, step numbers, the demo's sentence. Change them with the brand. |
| `--tile-…`, `--tint` | blue, green, violet, cream | Tile colours. May match the states, but have their own names, so renaming a state breaks nothing. |
| State colours | green, orange, blue, purple | One per state, dark enough for white text. Each means only its own state. |
| `--sign` | Koulen | Headlines, big numbers and the name: letters like a hand-painted shop sign. Always weight 400. |
| Body | Kantumruy Pro | Everything else, 16 to 17px. |
| `--gap` | `clamp(72px, 10vw, 136px)` | Space above and below a section. |
| `--page-width` | up to 1240px | |

Choose the headline font for the place and trade, the way Koulen comes from Cambodian shop signs. Keep Koulen for Khmer businesses. For others pick one display face with the same confidence and self-host it with its licence.

**Khmer needs its own numbers.** Khmer letters stack above and below the line, so `:lang(km)` uses a line height of 1.6 for headlines and 1.8 for text, and headlines about a quarter smaller. Never set letter-spacing on Khmer and never put `overflow: hidden` tight around it. Write the Khmer as Khmer, not word by word from English, and tell the user when no Khmer reader has checked it.

## Page order

Dark photo hero → dark demo → white steps → colour tiles → warm grey people → dark photo start → footer. Loud and quiet sections alternate, so each one arrives fresh. Drop a section that has nothing true to say; four strong ones beat seven thin ones.

## What makes it look right

- **Real screens in real devices.** The tablet and phone hold the product's actual screens. No grey-box mock-ups, no invented charts, no stock laptop.
- **One loud thing per screenful.** The hero has the device; the tiles have colour; the people section is calm.
- **Tiles show, not tell.** Each holds a small working picture of its fact: a receipt that prints, a PIN being typed, chat bubbles arriving. An icon with two lines of text is not a tile.
- **Flat, solid colour** on tiles. No gradients for decoration, glass cards, glowing blobs, or purple-to-blue anything. The only gradients darken a photo behind text.
- **Radii say what things are:** 12px buttons, 20px tiles, 99px pills, 28px devices.
- **Plain words.** Short sentences a busy owner understands. "Settle in dollars or riel", not "Seamless multi-currency solution".
- **Only true claims.** No invented customers, ratings, numbers, prices or logos. Leave out what is unknown and tell the user what is missing.

## Rules that keep it solid

- Everything works and is readable without JavaScript, without WebGL and with reduced motion. Hidden starting states live only under `.motion`, which the script adds.
- Load nothing from other sites: fonts, scripts, icons and pictures are in the project. It is faster, works on weak connections and leaks no visitors.
- Real `<button>`, `<a>`, `<details>` and `<form>`; visible focus; one `h1`; `alt` on content pictures and `alt=""` on decoration; 44px targets on phones.
- Pictures are WebP with `width` and `height`; the hero has a 960px version; everything below it is `loading="lazy"`.
- On phones: the links fold behind a menu button while Contact stays visible, phones swipe sideways only, and nothing makes the page scroll sideways. A sideways phone (under 500px high) has its own rules.
- The contact form posts to a real endpoint with validation, a rate limit and a hidden box for robots. The starter's form goes nowhere until you connect it.
