// Tradução do site por dicionário, feita DEPOIS do build (dist/**/*.html em português -> dist/en e dist/es).
// A chave do dicionário é o texto em português, exatamente como aparece na página (espaços normalizados).
import * as cheerio from 'cheerio';

export const SITE = 'https://www.pousadadasnascentes.com.br';
export const IDIOMAS = {
  en: { html: 'en', og: 'en_US', hreflang: 'en', rotulo: 'EN' },
  es: { html: 'es', og: 'es_ES', hreflang: 'es', rotulo: 'ES' },
};
const PAGINAS = ['/', '/suites', '/experiencia', '/cafe-da-manha', '/lua-de-mel', '/localizacao', '/pacotes'];
const PREFIXOS = ['/suites/', '/pacotes/'];

// Quais páginas existem nos 3 idiomas (o blog, as políticas e a página de links ficam só em português).
export function emEscopo(caminho) {
  const p = caminho.length > 1 ? caminho.replace(/\/$/, '') : caminho;
  return PAGINAS.includes(p) || PREFIXOS.some((x) => p.startsWith(x));
}
export function arquivoParaCaminho(rel) { // 'suites/amarula.html' -> '/suites/amarula'
  let p = '/' + rel.replace(/\\/g, '/').replace(/\.html$/, '');
  if (p === '/index') p = '/';
  return p;
}
export function caminhoParaArquivo(caminho) { // '/' -> 'index.html'
  return caminho === '/' ? 'index.html' : caminho.slice(1) + '.html';
}
export function urlDoIdioma(caminho, lang) {
  if (!lang || lang === 'pt') return caminho;
  return caminho === '/' ? `/${lang}/` : `/${lang}${caminho}`;
}

const INLINE = new Set(['a', 'em', 'strong', 'b', 'i', 'span', 'br', 'small', 'sup', 'sub', 'abbr', 'mark', 'u', 'wbr', 'time', 's']);
const PULAR = new Set(['script', 'style', 'svg', 'noscript', 'iframe', 'head']);
const ATRIBUTOS = ['alt', 'title', 'aria-label', 'placeholder', 'data-name', 'data-slogan', 'data-desc', 'data-amenity'];
const TEM_LETRAS = /[A-Za-zÀ-ÿ]{2,}/;

export const norm = (s) => s.replace(/\s+/g, ' ').trim();
const soInline = ($, el) => $(el).find('*').toArray().every((c) => INLINE.has(c.tagName?.toLowerCase()));

// Percorre a página e chama visit(chave, aplicar) para cada texto traduzível.
// aplicar(novo) troca o texto na árvore.
export function percorrer($, visit) {
  const walk = (el) => {
    const tag = el.tagName?.toLowerCase();
    if (PULAR.has(tag)) return;
    for (const a of ATRIBUTOS) {
      const v = el.attribs?.[a];
      if (v && TEM_LETRAS.test(v)) visit(norm(v), (n) => { el.attribs[a] = n; });
    }
    // Texto corrido (com ou sem links/ênfases no meio) é traduzido de uma vez só.
    // Elemento sem texto próprio (ex.: dois links lado a lado) é aberto e cada filho é tratado separadamente.
    const textoProprio = (el.children ?? []).some((c) => c.type === 'text' && TEM_LETRAS.test(c.data));
    if (textoProprio && soInline($, el)) {
      const html = norm($(el).html() ?? '');
      if (html) visit(html, (n) => $(el).html(n));
      return;
    }
    for (const c of el.children ?? []) {
      if (c.type === 'text') {
        const t = norm(c.data);
        if (t && TEM_LETRAS.test(t)) visit(t, (n) => { c.data = c.data.replace(c.data.trim(), n); });
      } else if (c.type === 'tag') walk(c);
    }
  };
  const body = $('body').get(0);
  if (body) walk(body);
  // <title> e metas
  const title = $('title').first();
  if (title.length) visit(norm(title.text()), (n) => title.text(n));
  $('meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"],meta[property="og:image:alt"],meta[name="twitter:image:alt"]').each((_, m) => {
    const v = m.attribs.content;
    if (v && TEM_LETRAS.test(v)) visit(norm(v), (n) => { m.attribs.content = n; });
  });
  // dados estruturados (JSON-LD): textos longos
  $('script[type="application/ld+json"]').each((_, s) => {
    let obj; try { obj = JSON.parse($(s).html()); } catch { return; }
    const tocar = (o) => {
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (typeof v === 'string') {
          if (['name', 'description', 'text', 'headline', 'alternateName', 'slogan', 'priceRange'].includes(k) && v.split(' ').length >= 2 && TEM_LETRAS.test(v) && !/^https?:/.test(v)) visit(norm(v), (n) => { o[k] = n; });
        } else if (v && typeof v === 'object') tocar(v);
      }
    };
    tocar(obj);
    $(s).text(JSON.stringify(obj));
  });
}

// Texto da mensagem do WhatsApp dentro de links wa.me / api.whatsapp.com
function waLinks($, visit) {
  $('a[href*="wa.me"],a[href*="api.whatsapp.com"]').each((_, a) => {
    const href = a.attribs.href;
    const m = href.match(/([?&]text=)([^&]*)/);
    if (!m) return;
    let txt; try { txt = decodeURIComponent(m[2]); } catch { return; }
    const fim = /\s$/.test(txt) ? ' ' : '';
    visit(norm(txt), (n) => { a.attribs.href = href.replace(m[0], m[1] + encodeURIComponent(n + fim)); });
  });
}

export function extrairChaves(html) {
  const $ = cheerio.load(html);
  const chaves = new Set();
  percorrer($, (k) => chaves.add(k));
  waLinks($, (k) => chaves.add(k));
  return chaves;
}

export function traduzirPagina(html, caminho, lang, dic, faltando) {
  const cfg = IDIOMAS[lang];
  const $ = cheerio.load(html);
  const usar = (k, aplicar) => {
    const t = dic[k];
    if (t !== undefined && t !== '') aplicar(t);
    else faltando?.add(k);
  };
  percorrer($, usar);
  waLinks($, usar);
  // links internos: páginas dos 3 idiomas ganham o prefixo
  $('a[href]').each((_, a) => {
    const h = a.attribs.href;
    if (!h.startsWith('/') || h.startsWith('//')) return;
    const m = h.match(/^([^?#]*)(.*)$/);
    if (emEscopo(m[1])) a.attribs.href = urlDoIdioma(m[1].length > 1 ? m[1].replace(/\/$/, '') : m[1], lang) + m[2];
  });
  // cabeçalho do documento
  $('html').attr('lang', cfg.html);
  $('meta[property="og:locale"]').attr('content', cfg.og);
  const url = SITE + urlDoIdioma(caminho, lang);
  $('link[rel="canonical"]').attr('href', url);
  $('meta[property="og:url"]').attr('content', url);
  return $;
}

export function hreflangs(caminho) {
  const tags = [`<link rel="alternate" hreflang="pt-BR" href="${SITE}${caminho}">`];
  for (const [l, c] of Object.entries(IDIOMAS)) tags.push(`<link rel="alternate" hreflang="${c.hreflang}" href="${SITE}${urlDoIdioma(caminho, l)}">`);
  tags.push(`<link rel="alternate" hreflang="x-default" href="${SITE}${caminho}">`);
  return tags.join('');
}

// Preenche o seletor de idioma (PT | EN | ES) da página e marca o idioma atual.
export function seletor(html, caminho, atual) {
  const linhas = ['pt', 'en', 'es'].map((l) => {
    const c = IDIOMAS[l];
    const href = urlDoIdioma(caminho, l);
    const cur = l === atual ? ' aria-current="true"' : '';
    return `<a href="${href}" hreflang="${l === 'pt' ? 'pt-BR' : l}" lang="${l}"${cur}>${l.toUpperCase()}</a>`;
  }).join('');
  return html.replace(/<div class="lang-switch"([^>]*)>[\s\S]*?<\/div>/g, `<div class="lang-switch"$1>${linhas}</div>`);
}
export function semSeletor(html) {
  return html.replace(/<div class="lang-switch"[^>]*>[\s\S]*?<\/div>/g, '');
}
