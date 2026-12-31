// Rebuilds assets/preview.html, one file with every style, its fonts and its pictures inside.
// Only needed after a change in assets/styles.   node build-preview.mjs [output.html]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHOICES, COUNT, FONTS, SETS, STYLES, TRADES, content, css, faces, markupCode, picture, read, tone } from './styles.mjs';

const base64 = (file) => readFileSync(join(STYLES, file)).toString('base64');
const fonts = faces([...new Set(Object.values(FONTS).flat())])
    .map(({ rule, file }) => rule.replace(/url\([^)]*\)/, `url(data:font/woff2;base64,${base64(`fonts/${file}`)})`))
    .join('\n');
const images = {},
    samples = {};
for (const trade of TRADES) {
    samples[trade] = content(trade);
    // Only the pictures it names, whichever folder they are in.
    for (const [, name] of JSON.stringify(samples[trade]).matchAll(/"sample\/([^"]+)\.webp"/g))
        images[name] ??= readFileSync(picture(`sample/${name}.webp`)).toString('base64');
}
const info = { BUSINESS: Object.fromEntries(TRADES.map((trade) => [trade, samples[trade].tradeName])), SETS, COUNT, CHOICES, DOT: Object.fromEntries(Object.keys(CHOICES.tone.values).map((name) => [name, tone(name).brand])) };
const json = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');

// The page inside the frame. The panel around it is preview/shell.html.
const stage = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sample website</title>
<style>/*FONTS*/</style>
<style>${css(true)}</style>
</head>
<body>
<script>const IMG = /*IMG*/, TRADES = ${json(samples)};</script>
<script>${read('live.js')}\n${markupCode()}\n${read('preview/stage.js')}</script>
</body>
</html>`;
// Pictures go in before the page: the page has a slot of the same name.
const page = read('preview/shell.html')
    .replace('/*FONTS*/', () => fonts)
    .replace('/*IMG*/', () => JSON.stringify(images))
    .replace('/*INFO*/', () => json(info))
    .replace('/*STAGE*/', () => json(stage));
const out = process.argv[2] ?? join(STYLES, '..', 'preview.html');
writeFileSync(out, page);
console.log(`${out}: ${(page.length / 1e6).toFixed(1)} MB`);
