// Shared by make-site.mjs and build-preview.mjs: reads the styles and picks the fonts.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const STYLES = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'styles');
export const read = (name) => readFileSync(join(STYLES, name), 'utf8');
const all = (folder, ending) =>
    readdirSync(join(STYLES, folder))
        .filter((file) => file.endsWith(ending))
        .sort((a, b) => parseInt(a) - parseInt(b));

/** The sample businesses: restaurant, cafe … Each is one file in trades/ with its pictures in sample/<name>/, or with drawings. */
export const TRADES = all('trades', '.json')
    .map((file) => file.slice(0, -5))
    .sort((a, b) => (b === 'restaurant') - (a === 'restaurant') || a.localeCompare(b));
export const content = (trade = 'restaurant') => JSON.parse(read(`trades/${trade}.json`));
/** The ready-made sets: a name, a sample business and a choice for every part. */
export const SETS = JSON.parse(read('sets.json'));
/** All CSS files in the order of their numbers. The last one is only for the preview. */
export const css = (preview = false) =>
    all('css', '.css')
        .filter((file) => preview || !file.includes('preview-only'))
        .map((file) => read(`css/${file}`))
        .join('\n');
export const markupCode = () =>
    all('markup', '.js')
        .map((file) => read(`markup/${file}`))
        .join('\n');
export const markup = () => new Function(`${markupCode()}\nreturn { sections, wording, bar, drawing, DRAWINGS, PAGE };`)();
/** How many styles each part has, counted in the markup: { nav: 7, hero: 5 … }. */
export const COUNT = {};
for (const [group, number] of markup().sections({ lang: 'en', data: content(), src: String }))
    if (number && group !== 'photos') COUNT[group] = Math.max(COUNT[group] ?? 0, number);
export const picture = (path) =>
    [path, path.replace('sample/', 'sample/restaurant/')].map((name) => join(STYLES, name)).find((file) => existsSync(file)) ?? join(STYLES, path);
/** The colours of a named tone, read from the CSS: { brand, deep, accent, tint }. */
export const tone = (name) =>
    Object.fromEntries(
        [...css().match(new RegExp(`data-tone="${name}"\\]\\s*{([^}]*)}`))[1].matchAll(/--(\w+):\s*(#\w+)/g)].map(([, key, value]) => [key, value]),
    );
/** The choices that are not section styles, with their names in English and Khmer: look, corner, tone, font, motion. */
export const CHOICES = JSON.parse(read('choices.json'));
export const FONTS = CHOICES.font.families;
/** The @font-face rules of these families, each with the file it loads. */
export const faces = (families) =>
    [...read('fonts/fonts.css').matchAll(/@font-face\s*{[^}]*}/g)]
        .map(([rule]) => ({ rule, family: rule.match(/font-family:\s*["']?([^;"']+)/)[1].trim(), file: rule.match(/url\(["']?([^)"']+)/)[1] }))
        .filter(({ family }) => families.includes(family));
