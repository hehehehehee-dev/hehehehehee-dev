import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Ordinary text, with SVG keeping the grid intact and adding motion without JS.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'assets/cat.txt'), 'utf8').replaceAll('\r', '');
const rows = source.trimEnd().split('\n').map(line => line.padEnd(64, ' '));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const cell = 7.5, leading = 10.8, crop = 9;

function line(value, x, y, {size = 18, color = 'ink', weight = 400} = {}) {
  return `<text x="${x}" y="${y}" class="${color}" font-size="${size}" font-weight="${weight}">${escape(value)}</text>`;
}

function artRow(value, row, start = crop) {
  const text = value.slice(start).replace(/\s+$/, '');
  if (!text.trim()) return '';
  return `<text x="${(start - crop) * cell}" y="${row * leading}" textLength="${(text.length * cell).toFixed(1)}" lengthAdjust="spacingAndGlyphs">${escape(text)}</text>`;
}

function cat() {
  const body = [], tail = [], open = [], closed = [];
  rows.forEach((sourceRow, row) => {
    const base = [...sourceRow];
    if (row === 13) {
      for (const start of [23, 37]) {
        open.push(artRow(' '.repeat(start) + '\\_I_/', row, start));
        closed.push(artRow(' '.repeat(start) + '-----', row, start));
        for (let col = start; col < start + 5; col++) base[col] = ' ';
      }
    }
    if (row >= 32) {
      tail.push(artRow(sourceRow, row, 47));
      for (let col = 47; col < 64; col++) base[col] = ' ';
    }
    body.push(artRow(base.join(''), row));
  });
  return `<g class="cat ink" font-size="12.5" xml:space="preserve">${body.join('')}<g class="tail">${tail.join('')}</g><g class="eyes-open">${open.join('')}</g><g class="eyes-closed">${closed.join('')}</g></g>`;
}

function build({dark, mobile, still}) {
  const colors = dark
    ? {ink: '#d1d9e0', muted: '#8b949e', accent: '#8dd9ae', line: '#30363d'}
    : {ink: '#24292f', muted: '#59636e', accent: '#17643b', line: '#d1d9e0'};
  const width = mobile ? 560 : 1000;
  const height = mobile ? 1100 : 660;
  const content = [];
  content.push(line('~ $ cat ~/.profile', mobile ? 28 : 20, 30, {size: mobile ? 24 : 17, color: 'muted'}));
  content.push(`<path d="M${mobile ? 28 : 20} 52H${width - (mobile ? 28 : 20)}" stroke="${colors.line}"/>`);
  content.push(`<g transform="translate(${mobile ? 68 : 25} 88)">${cat()}</g>`);

  const x = mobile ? 42 : 510;
  const top = mobile ? 720 : 172;
  content.push(line('tuquyk', x, top, {size: mobile ? 48 : 54, weight: 700}));
  content.push(line('@hehehehehee-dev', x + 1, top + 34, {size: mobile ? 25 : 18, color: 'muted'}));
  content.push(line('"hehehehehehe"', x + 1, top + 78, {size: mobile ? 24 : 21, color: 'accent'}));
  const info = mobile
    ? [['builds', 'web + android'], ['into', 'accessibility / space'], ['tools', 'js / react / node'], ['', 'kotlin / python / three.js']]
    : [['builds', 'web + android'], ['into', 'accessibility'], ['', 'space / experiments'], ['tools', 'js / react / node'], ['', 'kotlin / python'], ['', 'three.js']];
  info.forEach(([label, value], index) => {
    const y = top + 140 + index * (mobile ? 34 : 33);
    content.push(line(label, x, y, {size: mobile ? 26 : 18, color: 'muted'}));
    content.push(line(value, x + (mobile ? 110 : 93), y, {size: mobile ? 26 : 18}));
  });
  const promptY = mobile ? 1060 : 572;
  content.push(line('~ $', x, promptY, {size: mobile ? 26 : 21, color: 'accent'}));
  content.push(line('pspspsps', x + 60, promptY, {size: mobile ? 26 : 21}));
  content.push(`<rect class="cursor accent-fill" x="${x + 60 + (mobile ? 26 : 21) * .6 * 8 + 12}" y="${promptY - (mobile ? 23 : 18)}" width="${mobile ? 13 : 11}" height="${mobile ? 27 : 22}"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">tuquyk — a cat in the terminal</title>
<desc id="desc">A large sitting cat drawn entirely from ASCII characters${still ? '' : ', blinking and gently flicking its tail'}. tuquyk, @hehehehehee-dev. Bio: hehehehehehe. Builds web and Android projects; interests include accessibility, space and experiments.</desc>
<style>
text {font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace; font-variant-ligatures: none; white-space: pre}
.ink {fill: ${colors.ink}} .muted {fill: ${colors.muted}} .accent {fill: ${colors.accent}} .accent-fill {fill: ${colors.accent}}
.eyes-closed {opacity: 0}
${still ? '' : `
.eyes-open {animation: blink-open 6.4s steps(1, end) infinite}
.eyes-closed {animation: blink-closed 6.4s steps(1, end) infinite}
.tail {transform-box: fill-box; transform-origin: 25% 90%; animation: tail 8s ease-in-out infinite}
.cursor {animation: cursor 1.2s steps(1, end) infinite}
@keyframes blink-open {0%,46%,50%,100% {opacity:1} 47%,49% {opacity:0}}
@keyframes blink-closed {0%,46%,50%,100% {opacity:0} 47%,49% {opacity:1}}
@keyframes tail {0%,38%,62%,100% {transform:rotate(0deg)} 44% {transform:rotate(-3deg)} 51% {transform:rotate(3deg)} 56% {transform:rotate(-1deg)}}
@keyframes cursor {0%,49% {opacity:1} 50%,100% {opacity:0}}
@media (prefers-reduced-motion: reduce) {* {animation:none !important}}
`}
</style>
${content.join('\n')}
</svg>\n`;
}

for (const dark of [false, true]) for (const mobile of [false, true]) for (const still of [false, true]) {
  const name = `cat-terminal${mobile ? '-mobile' : ''}-${dark ? 'dark' : 'light'}${still ? '-static' : ''}.svg`;
  fs.writeFileSync(path.join(root, 'assets', name), build({dark, mobile, still}));
  console.log(name);
}
