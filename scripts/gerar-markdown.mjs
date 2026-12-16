// Depois do build: gera uma versão em Markdown de cada página em dist/md/<caminho>.md.
// O .htaccess entrega esse arquivo quando o visitante pede "Accept: text/markdown" (agentes de IA).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';

const dist = 'dist';
const SITE = 'https://www.pousadadasnascentes.com.br';
const PULAR = new Set(['404.html', 'links.html']);

function* walk(d) {
  for (const n of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, n.name);
    if (n.isDirectory()) { if (n.name !== 'md' && n.name !== '_astro') yield* walk(p); }
    else if (n.name.endsWith('.html')) yield p;
  }
}

const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
td.remove(['script', 'style', 'noscript', 'svg', 'iframe', 'video', 'button']);
td.addRule('semImagemInline', { filter: (n) => n.nodeName === 'IMG', replacement: (_c, n) => { const alt = (n.getAttribute('alt') || '').trim(); return alt ? `[Foto: ${alt}]` : ''; } });

let feitas = 0;
for (const arq of walk(dist)) {
  const rel = arq.slice(dist.length + 1);
  if (PULAR.has(rel)) continue;
  const $ = cheerio.load(readFileSync(arq, 'utf8'));
  $('script, style, noscript, svg, header.topbar, nav.fullnav, .mdock, .msheet, .wa-float, #cc, [hidden], [aria-hidden="true"]').remove();
  $('nav a, footer a').after(' ');
  $('a[href]').each((_, a) => {
    const h = a.attribs.href;
    if (h.startsWith('/') && !h.startsWith('//')) a.attribs.href = SITE + h;
  });
  const titulo = ($('title').first().text() || '').trim();
  const desc = ($('meta[name="description"]').attr('content') || '').trim();
  const corpo = td.turndown($('body').html() || '').replace(/\n{3,}/g, '\n\n').trim();
  const caminho = rel === 'index.html' ? '/' : '/' + rel.replace(/\.html$/, '').replace(/\/index$/, '');
  const md = `---\ntitle: ${JSON.stringify(titulo)}\ndescription: ${JSON.stringify(desc)}\nurl: ${SITE}${caminho}\n---\n\n${corpo}\n`;
  const saida = join(dist, 'md', rel.replace(/\.html$/, '.md'));
  mkdirSync(dirname(saida), { recursive: true });
  writeFileSync(saida, md);
  feitas++;
}
console.log(`[markdown] ${feitas} página(s) em dist/md/`);
