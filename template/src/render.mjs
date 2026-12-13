// Renderização HTML estática. Regra de honestidade: nenhum número, avaliação,
// cupom, frete ou escassez é exibido sem estar no catálogo verificado.
export const esc = (s) => String(s ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtRating = (r) => r.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtCount = (n) => n.toLocaleString('pt-BR');
const fmtDate = (iso) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });

export function slugify(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export const paths = {
  home: '/',
  categories: '/categorias/',
  category: (name) => `/categorias/${slugify(name)}/`,
  product: (slug) => `/produto/${slug}/`,
  disclosure: '/legal/afiliados/',
};

const absolute = (site, path) => new URL(path, site.url.endsWith('/') ? site.url : `${site.url}/`).href;
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;

export const DISCLOSURE_SHORT = 'Este site contém links de afiliado: se você comprar por eles, podemos receber uma comissão, sem custo extra para você.';

/**
 * Bloco "por que vale a pena": só frases da descrição real e dados verificados
 * (nota, vendidos, desconto calculado, data de verificação). Sem descrição,
 * cai numa linha genérica da categoria — nunca inventa benefício.
 */
export function whyWorthIt(p) {
  const sentences = (p.description ?? '').replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length >= 25);
  const headline = sentences[0] ?? `Item da categoria ${p.category}, selecionado pela curadoria.`;
  const bullets = sentences.slice(1, 3);
  if (p.rating != null && p.rating >= 4.8) {
    bullets.push(`Nota ${fmtRating(p.rating)} na ${p.store} — quem comprou, aprovou.`);
  }
  if (p.sales_count != null && p.sales_count >= 100) {
    bullets.push(`${fmtCount(p.sales_count)} vendidos.`);
  }
  if (p.discount_percent != null && p.previous_price_brl != null && p.price_brl != null) {
    bullets.push(`De ${formatBRL(p.previous_price_brl)} por ${formatBRL(p.price_brl)} (${p.discount_percent}% a menos) na última conferência.`);
  }
  if (p.verified_at) bullets.push(`Preço e link conferidos em ${fmtDate(p.verified_at)}.`);
  return { headline, bullets: bullets.slice(0, 5) };
}

/** Meta description: preço só se real (nunca de demo); sem números inventados. */
export function metaDescription(p) {
  const price = p.price_brl != null && !p.is_demo ? `por ${formatBRL(p.price_brl)} na ${p.store}` : null;
  const parts = [p.title, price, p.rating != null ? `nota ${fmtRating(p.rating)}` : null].filter(Boolean);
  return `${parts.join(' — ')}. Veja detalhes e acesse a oferta.`.slice(0, 160);
}

/**
 * Product JSON-LD só com o que é exibido na página. AggregateRating apenas com
 * rating E review_count reais; offers apenas com preço real + link de afiliado;
 * availability omitida quando desconhecida.
 */
export function productJsonLd(site, p) {
  const data = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.title,
    category: p.category, url: absolute(site, paths.product(p.slug)),
  };
  if (p.description) data.description = p.description;
  if (p.image_url) data.image = p.image_url.startsWith('/') ? absolute(site, p.image_url) : p.image_url;
  if (p.rating != null && p.review_count != null && p.review_count > 0) {
    data.aggregateRating = { '@type': 'AggregateRating', ratingValue: Number(p.rating.toFixed(1)), reviewCount: p.review_count };
  }
  if (p.price_brl != null && !p.is_demo && p.affiliate_url) {
    const availability = p.availability === 'in_stock' ? 'https://schema.org/InStock'
      : p.availability === 'out_of_stock' ? 'https://schema.org/OutOfStock' : undefined;
    data.offers = {
      '@type': 'Offer', price: p.price_brl.toFixed(2), priceCurrency: 'BRL', url: p.affiliate_url,
      ...(availability ? { availability } : {}),
    };
  }
  return data;
}

function layout(site, { title, description, path, body, extraJsonLd = [] }) {
  const canonical = absolute(site, path);
  return `<!doctype html>
<html lang="${esc(site.locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(site.name)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<link rel="stylesheet" href="/styles.css">
${extraJsonLd.map(jsonLd).join('\n')}
</head>
<body>
<header class="site-header">
  <a class="brand" href="/">${esc(site.name)}</a>
  <nav><a href="/">Início</a> <a href="/categorias/">Categorias</a> <a href="${paths.disclosure}">Divulgação de afiliado</a></nav>
</header>
<main>
${body}
</main>
<footer class="site-footer">
  <p>${esc(DISCLOSURE_SHORT)} <a href="${paths.disclosure}">Saiba mais</a>.</p>
  <p>Preços e disponibilidade mudam: confira sempre na loja antes de comprar.</p>
</footer>
</body>
</html>
`;
}

function priceHtml(p) {
  if (p.price_brl == null) return '<p class="price">Preço a conferir na loja</p>';
  const prev = p.previous_price_brl != null ? `<s>${esc(formatBRL(p.previous_price_brl))}</s> ` : '';
  const disc = p.discount_percent != null ? ` <span class="badge">-${p.discount_percent}%</span>` : '';
  return `<p class="price">${prev}<strong>${esc(formatBRL(p.price_brl))}</strong>${disc}</p>`;
}

function ratingHtml(p) {
  if (p.rating == null) return '';
  const reviews = p.review_count != null ? ` (${fmtCount(p.review_count)} avaliações)` : '';
  return `<p class="rating">★ ${fmtRating(p.rating)}${esc(reviews)}</p>`;
}

export function productCard(p) {
  const img = p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy">` : '';
  return `<article class="card">
  ${img}
  <h3><a href="${paths.product(p.slug)}">${esc(p.title)}</a></h3>
  ${ratingHtml(p)}
  ${priceHtml(p)}
  <p class="store">${esc(p.store)} · ${esc(p.category)}</p>
</article>`;
}

const grid = (products) => `<section class="grid">${products.map(productCard).join('\n')}</section>`;

export function renderHome(site, products) {
  const featured = products.filter((p) => p.featured);
  const list = featured.length ? featured : products;
  const categories = [...new Set(products.map((p) => p.category))].sort();
  const body = `<h1>${esc(site.name)}</h1>
<p class="tagline">${esc(site.tagline)}</p>
<p class="disclosure">${esc(DISCLOSURE_SHORT)}</p>
<h2>Destaques</h2>
${grid(list)}
<h2>Categorias</h2>
<ul>${categories.map((c) => `<li><a href="${paths.category(c)}">${esc(c)}</a></li>`).join('')}</ul>`;
  return layout(site, {
    title: 'Início', description: `${site.name}: ${site.tagline}.`, path: paths.home, body,
    extraJsonLd: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url, inLanguage: site.locale }],
  });
}

export function renderCategoriesIndex(site, products) {
  const counts = new Map();
  for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const items = [...counts.entries()].sort().map(([c, n]) =>
    `<li><a href="${paths.category(c)}">${esc(c)}</a> (${n} ${n === 1 ? 'produto' : 'produtos'})</li>`).join('');
  return layout(site, {
    title: 'Categorias', description: `Categorias de ofertas do ${site.name}.`, path: paths.categories,
    body: `<h1>Categorias</h1><ul>${items}</ul>`,
  });
}

export function renderCategory(site, category, products) {
  const itemList = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: category,
    numberOfItems: Math.min(products.length, 30),
    itemListElement: products.slice(0, 30).map((p, i) => ({
      '@type': 'ListItem', position: i + 1, name: p.title, url: absolute(site, paths.product(p.slug)),
    })),
  };
  return layout(site, {
    title: category, description: `Ofertas de ${category} selecionadas pelo ${site.name}.`,
    path: paths.category(category), extraJsonLd: [itemList],
    body: `<nav class="breadcrumbs"><a href="/">Início</a> › <a href="/categorias/">Categorias</a> › ${esc(category)}</nav>
<h1>${esc(category)}</h1>
${grid(products)}`,
  });
}

export function renderProduct(site, p) {
  const why = whyWorthIt(p);
  const cta = p.affiliate_url
    ? `<p><a class="cta" href="${esc(p.affiliate_url)}" rel="sponsored nofollow noopener" target="_blank">Ver oferta na ${esc(p.store)}</a></p>`
    : '<p class="cta-disabled">Produto de demonstração — sem link de compra.</p>';
  const availability = p.availability === 'out_of_stock'
    ? '<p class="availability">Fora de estoque na última conferência.</p>' : '';
  const tip = p.editorial_tip ? `<aside class="tip"><strong>Dica:</strong> ${esc(p.editorial_tip)}</aside>` : '';
  const history = p.price_history?.length >= 2
    ? `<h2>Histórico de preço</h2><ul>${p.price_history.map((h) => `<li>${esc(h.date)}: ${esc(formatBRL(h.price_brl))}</li>`).join('')}</ul>` : '';
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: absolute(site, paths.home) },
      { '@type': 'ListItem', position: 2, name: p.category, item: absolute(site, paths.category(p.category)) },
      { '@type': 'ListItem', position: 3, name: p.title, item: absolute(site, paths.product(p.slug)) },
    ],
  };
  const body = `<nav class="breadcrumbs"><a href="/">Início</a> › <a href="${paths.category(p.category)}">${esc(p.category)}</a> › ${esc(p.title)}</nav>
<h1>${esc(p.title)}</h1>
${p.image_url ? `<img class="hero" src="${esc(p.image_url)}" alt="${esc(p.title)}">` : ''}
${ratingHtml(p)}
${priceHtml(p)}
${availability}
${cta}
<p class="disclosure">${esc(DISCLOSURE_SHORT)}</p>
<section class="why">
  <h2>Por que vale a pena</h2>
  <p>${esc(why.headline)}</p>
  ${why.bullets.length ? `<ul>${why.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
</section>
${tip}
${p.description ? `<h2>Descrição</h2><p>${esc(p.description)}</p>` : ''}
${history}`;
  return layout(site, {
    title: p.title, description: metaDescription(p), path: paths.product(p.slug), body,
    extraJsonLd: [productJsonLd(site, p), breadcrumb],
  });
}

export function renderDisclosure(site) {
  const body = `<h1>Divulgação de afiliado</h1>
<p>${esc(DISCLOSURE_SHORT)}</p>
<p>Isso não muda o preço para você e não influencia quais produtos entram no site: a curadoria usa preço, avaliação e disponibilidade verificados no momento da conferência.</p>
<p>Preços, frete, cupons e estoque são definidos pela loja e podem mudar sem aviso. Confira as condições finais na página da loja antes de concluir a compra.</p>`;
  return layout(site, {
    title: 'Divulgação de afiliado', description: `Como funcionam os links de afiliado do ${site.name}.`,
    path: paths.disclosure, body,
  });
}

export function render404(site) {
  return layout(site, {
    title: 'Página não encontrada', description: 'A página procurada não existe ou foi removida.',
    path: '/404.html', body: '<h1>Página não encontrada</h1><p><a href="/">Voltar para o início</a></p>',
  });
}

export function renderSitemap(site, products) {
  const urls = [paths.home, paths.categories, paths.disclosure,
    ...[...new Set(products.map((p) => p.category))].map((c) => paths.category(c)),
    ...products.map((p) => paths.product(p.slug))];
  const entries = urls.map((u) => `  <url><loc>${esc(absolute(site, u))}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export const renderRobots = (site) => `User-agent: *\nAllow: /\nSitemap: ${absolute(site, '/sitemap.xml')}\n`;
