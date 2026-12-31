# Sections of the story starter

This is about `assets/starter/`. For the style builder see `styles.md`.

Contents: [Adapting to another trade](#adapting-to-another-trade) · [Navigation](#navigation) · [Hero](#hero) · [Demo](#demo) · [Steps](#steps) · [Tiles](#tiles) · [People](#people) · [Start and footer](#start-and-footer) · [About](#about) · [Contact](#contact)

## Adapting to another trade

Choose the thing first; the rest follows.

| Trade | The thing | States | Number that goes up | Demo surface |
|---|---|---|---|---|
| Restaurant | table | Free, Seated, Cooking, Bill | money taken | floor plan |
| Laundry | machine | Free, Washing, Drying, Ready | loads finished | row of machines |
| Clinic | room | Free, Waiting, With doctor, Done | patients seen | corridor of rooms |
| Delivery | parcel | Packed, On the way, Arrived | parcels delivered | streets on a map |
| School | class | Open, Filling, Full | places booked | timetable |
| Repair shop | motorbike | In, Checking, Fixing, Ready | bikes handed back | bays |

**Renaming the states** takes four places, and they must match: the `[data-state="…"]` line and colour variables at the top of `site.css`; `data-state` in the markup; the keys and order of `data-words` and `data-said` on `[data-demo]`; `COLOURS` in `site-3d.js` if 3D stays. `site.js` reads the order from `data-words`: finishing the last state counts as one completed round. Three to five states work; `.states` and `.route` have four columns, so change `repeat(4, …)` for another number.

If the thing has no natural states (a law office, a portfolio), follow the *customer* instead: Ask, Meet, Agree, Done. If even that is forced, use another style.

## Navigation

Clear over the photo, solid after 24px, a pill that slides to the section being read (`.mark`), and a thin line for how far down the page. Three section links, About, and Contact as the one white button. Links carry the `#id` of a section on the same page; `site.js` follows them.

Under 900px the links scroll sideways, and under 720px they fold behind the menu button, with Contact and the language staying in the bar.

## Hero

Job: say what it is and show it working within five seconds.

- Left: `h1`, one sentence of 20 to 30 words, two buttons (try it, see how). Right: `.scene` with the tablet, the phone in front, and `.notes` announcing what just happened. Under both: `.route`, one button per state.
- Tablet pictures, notes and route buttons are three lists with the **same length and order**; `site.js` moves them together every 4.2 seconds and waits 9 seconds after a visitor chooses.
- Tablet pictures are 1280 × 800, the phone 546 × 1064, from the real product in the page's language. The notes must match what the pictures show, down to table numbers and amounts. Visitors do notice.
- The photo is the customer's own place if they have one. It needs a dark, calm left side; `.hero::before` darkens it further. Otherwise use CC0 or properly licensed photos and record the source.
- `.scene` is `aria-hidden`; the route and the text carry the same story for screen readers.

A web-only product can use a browser window in place of the tablet: keep `.rig`, change the frame. A physical service (a salon, a workshop) can put two or three of its own photos in the frame.

## Demo

Job: let them use the product without signing up. This is the section people remember.

- `[data-demo]` holds the words; each `[data-table]` button is one unit (the attribute name is only a hook). A tap moves it to the next state, the coloured counts follow, and a sentence says what happened.
- `data-said` sentences use `:table`, `:usd` and `:khr`. The key is the state being *entered*; `paid` is used when the last state finishes.
- For another currency or for plain counts, change `money()` and `bills` in `site.js` and the two outputs `[data-usd]` and `[data-khr]`.
- Left alone, the demo plays by itself, but only on screen, and it stops for eight seconds after a tap and while the keyboard is inside.
- Units are placed in hundredths of the room: `left`, `top`, `width`, `height` in `em`. `i` elements are chairs; leave them out for things without seats. Shapes: `round`, `square`, `long`.
- Give the changing sentence `role="status"` when only taps change it. While the demo plays by itself this would interrupt screen readers, so set it on the first tap.

## Steps

Job: explain the flow to someone who wants detail. `<details name="step">`, one open at a time, each with its screen beside it on wide pages and below it on phones. Three to five steps; the title is something a person does ("Take the order at the table"). The open title takes the state's colour from `data-state`.

## Tiles

Job: the facts that make these customers say "this is for us". Not a feature list.

- A grid of three columns: one tall tile (`grid-row: span 2`) for the strongest fact, four normal ones, and one full-width strip. For another count, keep one tall or one wide so it does not become a plain grid of cards.
- Each tile: heading, one or two sentences, an icon, and `.art`, the small picture of the fact made in HTML so it stays sharp and can move.
- The classes (`money`, `language`, `void`, `telegram`, `tv`, `backup`) set the tile's colour, the picture and the icon's movement. Rename them for the new facts in the CSS and the markup together.
- Text must reach 4.5:1 on its tile. Pale tiles (`#ffedd5`, `#ede9fe`) take dark text.
- Icons: `data-glyph` SVGs that draw themselves with SMIL, started by `site.js`. Use one family, with its licence. Iconify's Line-MD set is MIT.

## People

Job: each reader finds themselves. One phone per role with that role's own screen, cropped at the bottom, on calm warm grey. Three to five; `--i` runs from -2 to 2 around the middle one and spreads them like a hand of cards. On phones the row swipes sideways, with the next one showing at the edge.

`.phones` has `overflow-y: hidden` and the phones do not move on small screens, both on purpose: without them a finger drags the pictures up and down.

## Start and footer

Three numbered steps from "contact us" to "you are running", over a second photo under a dark layer. State what really happens after someone writes. The footer is one line: name, what it is, links.

## About

`about.html` tells one evening: the room stays in view while the hours scroll past, and the clock, the daylight and the states move with them. `data-hour` and `data-tables` on each `li` drive it; `data-words` sits on `[data-evening]`. Follow it with the owner's own words, then promises you can keep. Do not invent a company history.

## Contact

The form is an order slip on a counter: slightly turned, torn at the bottom, stamped when sent. Name, one way to reach them, one optional field, message. Fewer fields bring more messages. Beside it, only the contact ways that exist. Then what happens next, in three steps.

After sending, show the thanks on the slip with the visitor's own name and number, so they can see a typing mistake.
