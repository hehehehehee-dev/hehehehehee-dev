import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Hand-written frames: the motion comes from changing legs, tail and eyes,
// rather than translating a decorative mascot around a card.
const frames = [
  [
    '             /\\_/\\',
    '            /  o o  \\',
    '           (    "    )',
    '            \\  =  /',
    '          .-`-----`-.',
    '        _/  /|   |\\  \\_',
    '      _/___/ |   | \\___\\_',
    '     /      /|   |\\      \\',
    '    /______/ |   | \\______\\',
    '       ||   |   |   ||',
    '       ||   |___|   ||',
    '       ||  /     \\  ||',
    '       ||_/       \\_||',
    '      /_______________\\',
    '       /  /       \\  \\',
    '      /__/         \\__\\',
  ],
  [
    '             /\\_/\\',
    '            /  - -  \\',
    '           (    "    )',
    '            \\  =  /',
    '          .-`-----`-.',
    '       __/  /|   |\\  \\__',
    '      /_____/ |   | \\_____\\',
    '     /      / |   | \\      \\',
    '    /______/  |   |  \\______\\',
    '       ||   |   |   ||',
    '       ||  _|___|_  ||',
    '       ||_/       \\_||',
    '      /_______________\\',
    '     /  /           \\  \\',
    '    /__/             \\__\\',
    '          ~  ~  ~',
  ],
  [
    '             /\\_/\\',
    '            /  o ^  \\',
    '           (    "    )',
    '            \\  =  /',
    '          .-`-----`-.',
    '        _/  /|   |\\  \\_',
    '      _/___/ |   | \\___\\_',
    '     /      /|   |\\      \\',
    '    /______/ |   | \\______\\',
    '       ||   |   |   ||',
    '       ||   |___|   ||',
    '       ||  /     \\  ||',
    '       ||_/       \\_||',
    '      /_______________\\',
    '      /  /         \\  \\',
    '     /__/           \\__\\',
  ],
];

function textBlock(lines, x, y, size, lineHeight) {
  const tspans = lines.map((line, i) => `<tspan x="${x}" y="${(y + i * lineHeight).toFixed(1)}">${esc(line)}</tspan>`).join('');
  return `<text class="ascii ink" font-size="${size}" xml:space="preserve">${tspans}</text>`;
}

function frameGroup(frame, x, y, size, lineHeight, mode) {
  return textBlock(frame, x, y, size, lineHeight);
}

function build({theme, mobile, mode}) {
  const dark = theme === 'dark';
  const width = mobile ? 560 : 1000;
  const height = mobile ? 980 : 620;
  const colors = dark
    ? {bg: '#0d1117', panel: '#161b22', ink: '#e6edf3', muted: '#8b949e', line: '#30363d', accent: '#7ee787', warm: '#ffa657'}
    : {bg: '#ffffff', panel: '#f6f8fa', ink: '#24292f', muted: '#57606a', line: '#d0d7de', accent: '#1a7f37', warm: '#bc4c00'};
  const terminalX = 24, terminalY = 24, terminalW = width - 48, terminalH = height - 48;
  const catX = mobile ? 74 : 48;
  const catY = mobile ? 182 : 210;
  const fontSize = mobile ? 13.2 : 16.5;
  const lineHeight = mobile ? 15.2 : 18.8;
  const titleX = mobile ? 32 : 560;
  const titleY = mobile ? 535 : 150;
  const motion = mode === 'animated' ? `
  <animateTransform attributeName="transform" type="translate" values="-18 0; 28 0; 92 0; 28 0; -18 0" keyTimes="0;.22;.5;.78;1" dur="8s" repeatCount="indefinite"/>
` : '';
  const animatedFrames = `<g class="frame-one">${frameGroup(frames[0], 0, 0, fontSize, lineHeight, mode)}</g><g class="frame-two">${frameGroup(frames[1], 0, 0, fontSize, lineHeight, mode)}</g><g class="frame-three">${frameGroup(frames[2], 0, 0, fontSize, lineHeight, mode)}</g>`;
  const mover = `<g transform="translate(${catX} ${catY})"><g class="walker">${motion}${animatedFrames}</g></g>`;
  const staticMover = mode === 'static'
    ? `<g transform="translate(${mobile ? 74 : 48} ${catY})">${textBlock(frames[0], 0, 0, fontSize, lineHeight)}</g>`
    : mover;
  const promptY = mobile ? 875 : 556;
  const info = mobile ? [
    ['tuquyk', 42, titleY, 42, 'ink'],
    ['@hehehehehee-dev', 43, titleY + 32, 18, 'muted'],
    ['"hehehehehehe"', 43, titleY + 68, 18, 'accent'],
    ['builds  web + android', 43, titleY + 122, 17, 'ink'],
    ['into    accessibility / space', 43, titleY + 151, 17, 'ink'],
    ['tools   js / react / node', 43, titleY + 180, 17, 'ink'],
  ] : [
    ['tuquyk', titleX, titleY, 52, 'ink'],
    ['@hehehehehee-dev', titleX + 1, titleY + 35, 18, 'muted'],
    ['"hehehehehehe"', titleX + 1, titleY + 74, 20, 'accent'],
    ['builds', titleX, titleY + 145, 18, 'muted'],
    ['web + android', titleX + 108, titleY + 145, 18, 'ink'],
    ['into', titleX, titleY + 178, 18, 'muted'],
    ['accessibility / space', titleX + 108, titleY + 178, 18, 'ink'],
    ['tools', titleX, titleY + 211, 18, 'muted'],
    ['js / react / node', titleX + 108, titleY + 211, 18, 'ink'],
    ['kotlin / python / three.js', titleX + 108, titleY + 244, 18, 'ink'],
  ];
  const infoSvg = info.map(([value, x, y, size, color]) => `<text class="${color}" x="${x}" y="${y}" font-size="${size}">${esc(value)}</text>`).join('');
  const cursor = `<text class="accent" x="${mobile ? 43 : titleX}" y="${promptY}" font-size="${mobile ? 18 : 20}">~ $ pspspsps <tspan class="cursor">█</tspan></text>`;
  const stage = `<text class="muted" x="${mobile ? 32 : 48}" y="${mobile ? 102 : 110}" font-size="${mobile ? 13 : 15}">ASCII CAT SCENE / ${mode === 'static' ? 'STILL FRAME' : 'FRAME 01 → 02 → 03'}</text>`;
  const topPrompt = `<text class="muted" x="${mobile ? 32 : 48}" y="${mobile ? 74 : 82}" font-size="${mobile ? 17 : 18}">~ $ ./cat --mood=curious</text>`;
  const floor = `<text class="dim" x="${catX - 4}" y="${catY + 17 * lineHeight}" font-size="${fontSize}">._._._._._._._._._._._._._._._._._._._._._._._._._._._.</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">tuquyk — animated ASCII cat scene</title>
<desc id="desc">A hand-written ASCII cat walks through a terminal scene${mode === 'animated' ? ', changing poses, blinking and moving its tail' : ''}. Profile text identifies tuquyk and @hehehehehee-dev.</desc>
<style>
svg {background:${colors.bg}} text {font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-variant-ligatures:none;white-space:pre}
.ink{fill:${colors.ink}} .muted{fill:${colors.muted}} .dim{fill:${colors.line}} .accent{fill:${colors.accent}} .warm{fill:${colors.warm}}
.walker{will-change:transform}.frame-one,.frame-two,.frame-three{opacity:1}
${mode === 'animated' ? `.frame-one{animation:frame-one 3.6s steps(1,end) infinite}.frame-two{animation:frame-two 3.6s steps(1,end) infinite}.frame-three{animation:frame-three 3.6s steps(1,end) infinite}.cursor{animation:cursor 1.1s steps(1,end) infinite}@keyframes frame-one{0%,26%,64%,100%{opacity:1}28%,62%{opacity:0}}@keyframes frame-two{0%,26%,64%,100%{opacity:0}28%,62%{opacity:1}}@keyframes frame-three{0%,64%,100%{opacity:0}66%,98%{opacity:1}}@keyframes cursor{0%,49%{opacity:1}50%,100%{opacity:0}}` : ''}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x="${terminalX}" y="${terminalY}" width="${terminalW}" height="${terminalH}" rx="18" fill="${colors.panel}" stroke="${colors.line}" stroke-width="2"/>
<circle cx="${terminalX + 24}" cy="${terminalY + 23}" r="5" fill="${colors.warm}"/><circle cx="${terminalX + 42}" cy="${terminalY + 23}" r="5" fill="${colors.accent}"/><circle cx="${terminalX + 60}" cy="${terminalY + 23}" r="5" fill="${colors.line}"/>
${topPrompt}${stage}<path d="M${terminalX + 24} ${mobile ? 122 : 134}H${terminalX + terminalW - 24}" stroke="${colors.line}"/>
<clipPath id="cat-window"><rect x="${mobile ? 30 : 40}" y="${mobile ? 140 : 150}" width="${mobile ? 500 : 470}" height="${mobile ? 350 : 370}" rx="4"/></clipPath>
<g clip-path="url(#cat-window)">${staticMover}</g>${floor}
${infoSvg}${cursor}
</svg>\n`;
}

const variants = [];
for (const theme of ['light', 'dark']) for (const mobile of [false, true]) for (const mode of ['animated', 'static']) {
  const name = `cat-scene${mobile ? '-mobile' : ''}-${theme}${mode === 'static' ? '-static' : ''}.svg`;
  fs.writeFileSync(path.join(assets, name), build({theme, mobile, mode}));
  variants.push(name);
}
fs.writeFileSync(path.join(assets, 'cat-scene.txt'), frames.map((frame, i) => `FRAME ${i + 1}\n${frame.join('\n')}`).join('\n\n') + '\n');
console.log(variants.join('\n'));
