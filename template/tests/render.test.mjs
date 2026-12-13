import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metaDescription, productJsonLd, renderProduct, slugify, whyWorthIt } from '../src/render.mjs';

const site = { name: 'Meus Achadinhos', tagline: 'Ofertas conferidas', url: 'https://example.com', locale: 'pt-BR' };
const product = (over = {}) => ({
  id: 'p-1', slug: 'produto-um', title: 'Produto um',
  description: 'Benefício real descrito pelo vendedor com detalhes suficientes. Segundo benefício também real e verificável.',
  category: 'Casa & Cozinha', image_url: null, price_brl: 50, previous_price_brl: 100,
  discount_percent: 50, affiliate_url: 'https://loja-exemplo.com.br/produto', store: 'Loja Exemplo',
  rating: null, review_count: null, sales_count: null, availability: 'unknown', status: 'approved',
  featured: false, tags: [], updated_at: '2026-01-01T12:00:00Z', is_demo: false,
  verified_at: null, editorial_tip: null, price_history: [], ...over,
});

test('slugify remove acentos e normaliza', () => {
  assert.equal(slugify('Casa & Cozinha'), 'casa-cozinha');
  assert.equal(slugify('Acessórios'), 'acessorios');
});

test('JSON-LD nunca inventa avaliação: sem review_count, sem aggregateRating', () => {
  assert.equal(productJsonLd(site, product({ rating: 4.9 })).aggregateRating, undefined);
  const withReviews = productJsonLd(site, product({ rating: 4.9, review_count: 320 }));
  assert.equal(withReviews.aggregateRating.reviewCount, 320);
});

test('JSON-LD: offers só com preço real + link; availability omitida se desconhecida', () => {
  assert.equal(productJsonLd(site, product({ is_demo: true })).offers, undefined);
  assert.equal(productJsonLd(site, product({ affiliate_url: null })).offers, undefined);
  assert.equal(productJsonLd(site, product()).offers.availability, undefined);
  assert.equal(productJsonLd(site, product({ availability: 'in_stock' })).offers.availability, 'https://schema.org/InStock');
});

test('meta description não usa preço de demonstração', () => {
  assert.ok(!metaDescription(product({ is_demo: true })).includes('50'));
  assert.ok(metaDescription(product()).includes('50'));
});

test('"por que vale a pena" só usa dados verificados', () => {
  const semProva = whyWorthIt(product({ description: null }));
  assert.ok(!semProva.bullets.some((b) => /nota|vendidos/i.test(b)));
  const comProva = whyWorthIt(product({ rating: 4.9, sales_count: 1500, verified_at: '2026-01-01T09:00:00Z' }));
  assert.ok(comProva.bullets.some((b) => b.includes('4,9')));
  assert.ok(comProva.bullets.some((b) => b.includes('1.500 vendidos')));
  assert.ok(comProva.bullets.some((b) => b.includes('conferidos')));
  // Nota fraca não vira prova social.
  assert.ok(!whyWorthIt(product({ rating: 4.2 })).bullets.some((b) => b.includes('4,2')));
});

test('página do produto: divulgação, rel sponsored e escape de HTML', () => {
  const html = renderProduct(site, product({ title: 'Produto <script>alert(1)</script>' }));
  assert.ok(html.includes('links de afiliado'));
  assert.ok(html.includes('rel="sponsored nofollow noopener"'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('Por que vale a pena'));
});

test('produto demo sem link não ganha CTA de compra', () => {
  const html = renderProduct(site, product({ is_demo: true, affiliate_url: null }));
  assert.ok(html.includes('Produto de demonstração'));
  assert.ok(!html.includes('class="cta"'));
});
