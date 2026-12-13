import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CatalogError, isValidAffiliateUrl, isValidImageUrl, validateCatalog } from '../src/catalog.mjs';

const HOSTS = ['loja-exemplo.com.br'];
const opts = { affiliateHosts: HOSTS, forbidDemo: false };
const base = () => ({
  id: 'p-1', slug: 'produto-um', title: 'Produto um', description: 'Descrição válida do produto.',
  category: 'Casa', image_url: '/images/x.webp', price_brl: 50, previous_price_brl: null,
  discount_percent: null, affiliate_url: 'https://loja-exemplo.com.br/produto', store: 'Loja Exemplo',
  rating: null, review_count: null, sales_count: null, availability: 'unknown', status: 'approved',
  featured: false, tags: [], updated_at: '2026-01-01T12:00:00Z', is_demo: false,
  verified_at: null, editorial_tip: null, price_history: [],
});
const wrap = (...products) => ({ schema_version: 1, generated_at: '2026-01-01T12:00:00Z', products });

test('catálogo de exemplo do template é válido e pula o não aprovado', () => {
  const json = JSON.parse(readFileSync(new URL('../catalog.example.json', import.meta.url), 'utf8'));
  const res = validateCatalog(json, opts);
  assert.deepEqual(res.errors, []);
  assert.equal(res.skipped.notApproved, 1);
  assert.ok(res.products.every((p) => p.is_demo));
});

test('modo real proíbe produto de demonstração', () => {
  const res = validateCatalog(wrap({ ...base(), is_demo: true }), { affiliateHosts: HOSTS, forbidDemo: true });
  assert.ok(res.errors.some((e) => e.includes('demonstração')));
});

test('não aprovados não publicam nem geram erro; status desconhecido é erro', () => {
  const items = ['draft', 'pending', 'rejected'].map((status, i) => ({ ...base(), id: `x${i}`, slug: `x-${i}`, status }));
  const res = validateCatalog(wrap(...items), opts);
  assert.equal(res.products.length, 0);
  assert.deepEqual(res.errors, []);
  assert.equal(validateCatalog(wrap({ ...base(), status: 'published' }), opts).errors.length, 1);
});

test('raiz inválida lança CatalogError', () => {
  assert.throws(() => validateCatalog({ ...wrap(), schema_version: 2 }, opts), CatalogError);
  assert.throws(() => validateCatalog(null, opts), CatalogError);
  assert.throws(() => validateCatalog({ schema_version: 1, generated_at: 'ontem', products: [] }, opts), CatalogError);
});

test('id e slug duplicados são rejeitados', () => {
  const res = validateCatalog(wrap(base(), base()), opts);
  assert.ok(res.errors.some((e) => e.includes('id duplicado')));
  assert.ok(res.errors.some((e) => e.includes('slug duplicado')));
});

test('link de afiliado: só https e host permitido', () => {
  assert.equal(isValidAffiliateUrl('https://loja-exemplo.com.br/a', HOSTS), true);
  assert.equal(isValidAffiliateUrl('https://sub.loja-exemplo.com.br/a', HOSTS), true);
  assert.equal(isValidAffiliateUrl('http://loja-exemplo.com.br/a', HOSTS), false);
  assert.equal(isValidAffiliateUrl('https://outra-loja.com/a', HOSTS), false);
  assert.equal(isValidAffiliateUrl('https://user:pass@loja-exemplo.com.br/a', HOSTS), false);
  assert.equal(isValidImageUrl('/images/a.webp'), true);
  assert.equal(isValidImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidImageUrl('//evil.example/a.webp'), false);
});

test('preço, desconto e histórico inconsistentes são rejeitados', () => {
  assert.ok(validateCatalog(wrap({ ...base(), price_brl: 10.999 }), opts).errors.length > 0);
  assert.ok(validateCatalog(wrap({ ...base(), previous_price_brl: 40 }), opts).errors.length > 0);
  assert.ok(validateCatalog(wrap({ ...base(), price_brl: 50, previous_price_brl: 100, discount_percent: 10 }), opts).errors.length > 0);
  assert.deepEqual(validateCatalog(wrap({ ...base(), price_brl: 50, previous_price_brl: 100, discount_percent: 50 }), opts).errors, []);
  const history = [{ date: '2026-01-02', price_brl: 60 }, { date: '2026-01-01', price_brl: 50 }];
  assert.ok(validateCatalog(wrap({ ...base(), price_history: history }), opts).errors.length > 0);
});

test('rating fora de 0-5 é rejeitado', () => {
  assert.ok(validateCatalog(wrap({ ...base(), rating: 5.5 }), opts).errors.length > 0);
});
