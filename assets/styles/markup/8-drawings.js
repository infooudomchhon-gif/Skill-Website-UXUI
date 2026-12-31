/* Drawn pictures, for a client without photos. In "photos", "gallery" or a product write "draw:scissors" where a file name would stand.
   A new drawing is one line: a name and shapes on a 24 × 24 grid. They are drawn with lines only, in the colours of the site. */
const DRAWINGS = {
    // Beauty and health
    scissors: '<circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M7.4 15.8 16.5 3.500M16.6 15.8 7.5 3.5"/>',
    comb: '<path d="M3.5 6.500h17v4h-17zM5 10.500v7M8 10.500v7M11 10.500v7M14 10.500v7M17 10.500v7M20 10.500v7"/>',
    dryer: '<path d="M4 5.500h9.500a4 4 0 0 1 0 8H4l-1-4 1-4ZM10.5 13.500l1 7h3.500l-.8-7M17.5 9.500h.01M13 9.500h.01"/>',
    brush: '<path d="M19.8 4.2c-1.500-1.500-8 3.800-10.300 7.300l3 3c3.500-2.300 8.800-8.800 7.300-10.300ZM9.500 11.500c-2.500-.4-4.200 1-4.500 3.500-.2 2-1 3-2.200 3.700 3.200 1.600 9.700 1.300 9.700-4.200"/>',
    drop: '<path d="M12 3s6.5 7 6.5 11.500a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3ZM9 14.500a3 3 0 0 0 3 3"/>',
    leaf: '<path d="M20 4C9 4 4.5 9 4.5 14.500c0 3 2 5 5 5C15.5 19.5 20 14 20 4ZM4 21c2-5 5.5-8.5 10-11"/>',
    heart: '<path d="M12 20S3.5 15 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 6-8.5 11-8.5 11Z"/>',
    tooth: '<path d="M7.5 3.500C5 3.5 3.8 5.5 4 8c.2 2 1.3 3 1.5 5.5.2 3 .8 7 2.5 7s1.5-6 4-6 2.3 6 4 6 2.3-4 2.5-7C18.7 11 19.8 10 20 8c.2-2.5-1-4.5-3.5-4.5-2 0-2.5 1-4.5 1s-2.5-1-4.5-1Z"/>',
    dumbbell: '<path d="M6 7v10M9 5v14M15 5v14M18 7v10M9 12h6M3.5 10v4M20.5 10v4"/>',
    // Learning and advice
    book: '<path d="M12 6.500C10 5 7 4.5 3.5 5v13.500c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.500V5C17 4.5 14 5 12 6.500ZM12 6.500V20"/>',
    pencil: '<path d="m4 20 1-4.500L16 4.500l3.5 3.500L8.5 19 4 20ZM13.5 7l3.5 3.5"/>',
    school: '<path d="M12 5 2.5 9.5 12 14l9.5-4.500L12 5ZM6.5 11.500V16c1.5 1.7 3.5 2.5 5.5 2.500s4-.8 5.5-2.500v-4.500M21.5 9.500v5.5"/>',
    chat: '<path d="M3.5 5h12v8.500H8L4.5 16v-2.500h-1V5ZM18 9h2.500v8.500h-1V20L16 17.500h-5V16"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-3.5 2.5-5.5 5.5-5.500s5.5 2 5.5 5.500M15.5 5.200a3 3 0 0 1 0 5.600M17 13.700c2.2.6 3.5 2.5 3.5 5.3"/>',
    paper: '<path d="M6 3.500h8.500L18.5 8v12.500H6v-17ZM14 3.500V8h4.500M9 12h6.500M9 15.500h6.5"/>',
    // Repair, tools and technology
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 18.500h3"/>',
    battery: '<rect x="3" y="7.5" width="16" height="9" rx="1.5"/><path d="M21.5 10.500v3M11.5 9l-2 3h3l-2 3"/>',
    plug: '<path d="M8.5 3v4.500M15.5 3v4.500M6 7.500h12v3a6 6 0 0 1-12 0v-3ZM12 16.500V21"/>',
    laptop: '<rect x="4.5" y="5" width="15" height="10.5" rx="1"/><path d="M2.5 19h19"/>',
    wrench: '<path d="M20 7.500a5 5 0 0 1-6.8 4.700L7 18.500a2 2 0 0 1-2.9-2.900l6.3-6.200A5 5 0 0 1 16.5 4l-2.7 2.7.4 3 3 .4L20 7.500Z"/>',
    roller: '<path d="M4 4h13v5H4V4ZM17 6.500h3v5h-8.500v3M10 14.500h3V21h-3v-6.500Z"/>',
    car: '<path d="M3.5 16.500v-4l2-1 2-5h9l2 5 2 1v4h-17ZM5.5 11.500h13"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>',
    bike: '<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16 9 9.500h6.500l3 6.500M9 9.500l3.5 6.500h-7M12.5 16l3-6.5-1-3H17M7.5 7.500h3"/>',
    truck: '<path d="M2.5 6h11.500v10.500H2.500V6ZM14 9.500h4l3.5 3.500v3.500H14"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    key: '<circle cx="7.5" cy="15.5" r="4"/><path d="M10.5 12.5 19.5 3.500M15.5 7.500l3 3M18 5l2 2"/>',
    // Shops and things
    bag: '<path d="M5 8h14l1 12.500H4L5 8ZM8.5 10.500V7a3.5 3.5 0 0 1 7 0v3.5"/>',
    shirt: '<path d="M8.5 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5.5-3a3.5 3.5 0 0 1-7 0Z"/>',
    gift: '<path d="M4 8.500h16V12H4V8.500ZM5.5 12v8h13v-8M12 8.500V20M12 8.500C8 8.5 7 7 7.5 5.500S11 4 12 8.500ZM12 8.500c4 0 5-1.5 4.5-3S13 4 12 8.500Z"/>',
    box: '<path d="M12 3 3.5 7.500v9L12 21l8.5-4.500v-9L12 3ZM3.5 7.5 12 12l8.5-4.500M12 12v9"/>',
    ring: '<circle cx="12" cy="15" r="5.5"/><path d="M9 3.500h6l2 2.5-5 3.700L7 6l2-2.500Z"/>',
    flower: '<circle cx="12" cy="8.5" r="2"/><path d="M12 6.500c-2-4 4-4 0 0ZM10 8.500c-4-2-4 4 0 0ZM14 8.500c4-2 4 4 0 0ZM12 10.500c-2 4 4 4 0 0ZM12 13.500V21M12 18.500c-3 0-4.5-1.5-5-3.500M12 19.500c3 0 4.5-1.5 5-3.5"/>',
    // Food
    cup: '<path d="M4.5 9h12v6a4.5 4.5 0 0 1-4.5 4.500H9A4.5 4.5 0 0 1 4.5 15V9ZM16.5 10.500h1.500a2.5 2.5 0 0 1 0 5h-1.500M8.5 3.500v2.500M12.5 3.500v2.5"/>',
    plate: '<circle cx="13.5" cy="12" r="5"/><circle cx="13.5" cy="12" r="2.3"/><path d="M2.5 4v4a2 2 0 0 0 4 0V4M4.5 4v16.5M21.5 20.5V4c-1.5 1.5-1.5 6 0 8"/>',
    cake: '<path d="M4 12.500h16V20H4v-7.500ZM4 16c2.7 2 5.3-2 8 0s5.3-2 8 0M12 8.500v4M12 3.500c2 2.5 0 3.5 0 3.500s-2-1 0-3.500Z"/>',
    // Home, travel and events
    house: '<path d="M3.5 11.5 12 4l8.5 7.500M5.5 10v10h13V10M10 20v-6h4v6"/>',
    bed: '<path d="M3 5v14.500M3 16h18v3.500M21 16v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12" r="2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.5 12H21M5.6 5.600l1.8 1.800M16.6 16.600l1.8 1.800M18.4 5.600l-1.8 1.800M7.4 16.600l-1.8 1.8"/>',
    camera: '<path d="M3.5 7.500h4l1.5-3h6l1.5 3h4v12h-17v-12Z"/><circle cx="12" cy="13" r="3.5"/>',
    music: '<circle cx="7" cy="17.5" r="2.8"/><circle cx="17" cy="15.5" r="2.8"/><path d="M9.8 17.500V6l10-2v11.5"/>',
    paw: '<path d="M12 11.500c-3 0-5.5 3-5.5 5.5 0 3 3 2.5 5.5 2.500s5.5.5 5.5-2.500c0-2.5-2.5-5.5-5.5-5.500Z"/><circle cx="5" cy="11" r="1.6"/><circle cx="9.2" cy="6.5" r="1.8"/><circle cx="14.8" cy="6.5" r="1.8"/><circle cx="19" cy="11" r="1.6"/>',
    // Fits anything
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.5"/>',
    calendar: '<path d="M4 5.500h16V20H4V5.500ZM4 10h16M8.5 3v4M15.5 3v4M9 15l2 2 4-4"/>',
    star: '<path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.800l6-.8L12 3.500Z"/>',
    shop: '<path d="M4.5 4h15l1.5 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0l1.5-5ZM5 11.700V20h14v-8.300M9.5 20v-5h5v5"/>',
    pin: '<path d="M12 21s7-6.5 7-11.500a7 7 0 1 0-14 0C5 14.5 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    shield: '<path d="M12 3 4.5 6v5.500c0 4.5 3 7.5 7.5 9.5 4.5-2 7.5-5 7.5-9.500V6L12 3ZM8.5 12l2.5 2.5 4.5-5"/>',
    wallet: '<path d="M4 7.500h16V20H4V7.500ZM4 7.5 15.5 4v3.500M20 11.500h-4.500a2.2 2.2 0 0 0 0 4.500H20"/>',
};
/* One picture. tone: { brand, deep, accent, tint }.   turn: 0, 1, 2 … gives neighbours another background.
   turn "wide" is a quiet pattern, made to stand behind words. The photo "place" always gets that one. */
function drawing(name, tone, turn = 0) {
    if (turn === 'wide') {
        const small = Array.from({ length: 35 }, (_, i) => {
            const row = Math.floor(i / 7);
            return `<g transform="translate(${(i % 7) * 260 + (row % 2) * 130 - 40} ${row * 215 + 20}) rotate(${((i * 5) % 7) * 6 - 18}) scale(4.6) translate(-12 -12)">${DRAWINGS[name]}</g>`;
        }).join('');
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="${tone.deep}"/><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="1" opacity=".2">${small}</g></svg>`;
    }
    const [back, disc, line] = [
        [tone.tint, '#fff', tone.brand],
        [tone.brand, tone.deep, '#fff'],
        ['#f1efea', tone.tint, tone.deep],
        [tone.deep, tone.brand, '#fff'],
    ][turn % 4];
    const shape = (size, x, y, more) =>
        `<g transform="translate(${x} ${y}) ${more ?? ''} scale(${size}) translate(-12 -12)" fill="none" stroke="${line}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${more ? 0.5 : 0.95}"${more ? ' opacity=".13"' : ''}>${DRAWINGS[name]}</g>`;
    // The same shape twice: huge and faint in a corner, and clear in the middle, where every crop keeps it.
    const [x, y, angle] = [[1080, 140, 18], [130, 780, -20], [1090, 790, -14], [120, 120, 22]][turn % 4];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice"><rect width="1200" height="900" fill="${back}"/>${shape(44, x, y, `rotate(${angle})`)}<circle cx="600" cy="450" r="310" fill="${disc}"/>${shape(15.5, 600, 450)}</svg>`;
}
