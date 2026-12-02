// Pós-build: gera as versões em inglês (dist/en) e espanhol (dist/es) das páginas principais.
//   node scripts/i18n.mjs              -> gera dist/en e dist/es, hreflang, seletor de idioma e sitemap
//   node scripts/i18n.mjs --extrair    -> escreve i18n/pt-textos.json com todos os textos em português
//   node scripts/i18n.mjs --pendentes  -> lista os textos que ainda não têm tradução (en e es)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { IDIOMAS, SITE, emEscopo, arquivoParaCaminho, caminhoParaArquivo, urlDoIdioma, extrairChaves, traduzirPagina, hreflangs, seletor, semSeletor } from './lib/i18n-core.mjs';

const dist = 'dist';
const modo = process.argv[2] || '';
function* walk(d, base = d) {
  for (const n of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, n.name);
    if (n.isDirectory()) { if (!['en', 'es', '_astro'].includes(n.name) || d !== dist) yield* walk(p, base); }
    else if (n.name.endsWith('.html')) yield p.slice(base.length + 1);
  }
}
const ler = (l) => { const f = `i18n/${l}.json`; return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}; };

const paginas = [...walk(dist)].map((rel) => ({ rel, caminho: arquivoParaCaminho(rel) })).filter((p) => emEscopo(p.caminho));

if (modo === '--extrair' || modo === '--pendentes') {
  const todas = new Map();
  for (const p of paginas) for (const k of extrairChaves(readFileSync(join(dist, p.rel), 'utf8'))) todas.set(k, (todas.get(k) || 0) + 1);
  const chaves = [...todas.keys()].sort((a, b) => a.localeCompare(b, 'pt'));
  if (modo === '--extrair') {
    writeFileSync('i18n/pt-textos.json', JSON.stringify(chaves, null, 1));
    console.log(`[i18n] ${chaves.length} texto(s) em português em ${paginas.length} página(s) -> i18n/pt-textos.json`);
  } else {
    for (const l of Object.keys(IDIOMAS)) {
      const d = ler(l);
      const falta = chaves.filter((k) => !d[k]);
      writeFileSync(`i18n/pendentes-${l}.json`, JSON.stringify(falta, null, 1));
      console.log(`[i18n] ${l}: ${falta.length} de ${chaves.length} texto(s) sem tradução -> i18n/pendentes-${l}.json`);
    }
  }
  process.exit(0);
}

// 1) versões traduzidas
const faltando = { en: new Set(), es: new Set() };
for (const lang of Object.keys(IDIOMAS)) {
  const dic = ler(lang);
  for (const p of paginas) {
    const orig = readFileSync(join(dist, p.rel), 'utf8');
    const $ = traduzirPagina(orig, p.caminho, lang, dic, faltando[lang]);
    let html = $.html();
    html = html.replace('</head>', hreflangs(p.caminho) + '</head>');
    html = seletor(html, p.caminho, lang);
    const out = join(dist, lang, caminhoParaArquivo(p.caminho));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
  }
}
// 2) páginas em português: hreflang e seletor; as que não têm tradução ficam sem seletor
for (const f of walk(dist)) {
  if (/^(en|es)[\\/]/.test(f)) continue;
  const caminho = arquivoParaCaminho(f);
  let html = readFileSync(join(dist, f), 'utf8');
  const novo = emEscopo(caminho) ? seletor(html, caminho, 'pt').replace('</head>', hreflangs(caminho) + '</head>') : semSeletor(html);
  if (novo !== html) writeFileSync(join(dist, f), novo);
}
// 3) sitemap com os 3 idiomas
const sm = join(dist, 'sitemap.xml');
if (existsSync(sm)) {
  let xml = readFileSync(sm, 'utf8');
  const alt = (c) => ['pt-BR', ...Object.values(IDIOMAS).map((x) => x.hreflang)].map((hl, i) => `<xhtml:link rel="alternate" hreflang="${hl}" href="${SITE}${urlDoIdioma(c, i === 0 ? 'pt' : Object.keys(IDIOMAS)[i - 1])}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${c}"/>`;
  xml = xml.replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">');
  xml = xml.replace(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g, (m, loc, lm) => {
    const c = loc.replace(SITE, '') || '/';
    if (!emEscopo(c)) return m;
    const outros = Object.keys(IDIOMAS).map((l) => `\n  <url><loc>${SITE}${urlDoIdioma(c, l)}</loc><lastmod>${lm}</lastmod>${alt(c)}</url>`).join('');
    return `<url><loc>${loc}</loc><lastmod>${lm}</lastmod>${alt(c)}</url>${outros}`;
  });
  writeFileSync(sm, xml);
}
const resumo = Object.entries(faltando).map(([l, s]) => `${l}: ${s.size} sem tradução`).join(' · ');
console.log(`[i18n] ${paginas.length} página(s) x ${Object.keys(IDIOMAS).length} idioma(s) geradas. ${resumo}`);
