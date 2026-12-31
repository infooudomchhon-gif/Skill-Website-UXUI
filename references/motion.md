# Motion

**Sites from `make-site.mjs`:** `js/site.js` puts `.m` on `<html>` when motion is welcome and `.seen` on each `.rv` or `.scene` as it comes into view; every hidden starting state in `css/site.css` hangs on `.m`, so without JavaScript everything shows. Elements with `data-in` get `--in` (0 to 1 while they scroll in), heroes get `--out`, and `--i` and `--k` are the order in a group. `data-motion` on `<html>` is the level: keep new effects off for `calm`. To add an effect, give the element `rv` and write one rule for `.m .thing.seen`. Between pages the browser's own view transitions run; the picture of a tapped product flies to its page.

**The story starter** (`assets/starter/`) is older and has its own names: there the class is `.motion` instead of `.m`, and scrolling parts have `data-scroll` instead of `data-in`. Everything from here on describes the starter. The ideas and timings hold for both.

Every movement has a cause in the story: a guest sits, paper prints, coins go to the counter. If you cannot say what a movement *means*, leave it out. That is the difference between this style and a page where everything fades up.

## How it is wired

`site.js` only sets classes and numbers; `site.css` does the moving.

| Hook | Set by | Meaning |
|---|---|---|
| `.motion` on `<html>` | script, unless reduced motion | Hidden starting states exist only under this class, so the page is complete without the script. |
| `.seen` | IntersectionObserver at 35%, once | The part has arrived: play its movement. |
| `--in` | scroll, on `[data-scroll]` | 0 at the bottom edge, 1 when fully arrived. |
| `--out` | scroll, on `[data-scroll]` | 0 until the top is reached, 1 when gone. |
| `--mx`, `--my` | mouse over the hero | -1 to 1; the device turns. |
| `--lean-x`, `--lean-y` | mouse over a tile or phone | The card leans towards the mouse. |
| `--i` | markup | Place in a row, for staggering. |

A new moving part needs `data-scroll`, or a place in the `arrive` list, and CSS under `.motion`.

## Timing

- Arriving: 0.7 to 1.5s with `cubic-bezier(.16, 1, .3, 1)`, fast then settling.
- Something popping up (a note, a chat bubble): 0.5s with `cubic-bezier(.34, 1.5, .64, 1)`, a small overshoot.
- Machine movement (printing): `ease-in-out`, continuous. Stepped printing looked broken.
- Hover and press: 0.16 to 0.35s.
- Staggers: 70 to 280ms, and the whole group done within about 1.5s.
- One loop at a time in view. Loops stop off screen and when the tab is hidden.

Animate `transform`, `translate`, `scale`, `rotate`, `opacity` and `clip-path` only. `translate`, `scale` and `rotate` as separate properties let scroll, hover and entrance work on one element without overwriting each other.

## Recipes in the starter

- **Device swings in** (`swing`, `lift`, `bob`): the tablet turns into place, the phone lands in front, then floats slowly.
- **Screen stands up** (`.steps img`): lies back like a tablet on a table and rises with `--in`.
- **Paper prints** (`print`): `clip-path` opens downwards while the paper slides.
- **PIN, then the line is crossed out** (`dot`, `.pin s`): cause first, effect after.
- **Boards flip, bubbles pop, bars grow** (`flip`, `pop`, `grow`).
- **Hand of cards** (`.phone`): the phones fan out from behind their names.
- **Icons draw themselves**, then make one small movement that suits them; one tile takes a turn every 2.6s.
- **Numbers** count to the new total in 0.7s; a changed count hops once.

## Reduced motion

The last rule in `site.css` stops transitions and animations, and `site.js` leaves out `.motion`, the hero timer, the self-playing demo and the 3D room. Everything must be in its *finished* place: the receipt printed, the icons drawn, every tile readable. Test it; the checker takes pictures of it.

## Mistakes already made once

- A stepped receipt looked like stutter. It is now one smooth second.
- The entrance on swipeable phones moved them up and down under the finger. On small screens they stay still.
- The flat plan flashed before the 3D room. The page now decides before the first paint (`will-3d`).
- `overflow: hidden` on a perspective parent cuts the tilted device; use `overflow: clip` on the section instead.
