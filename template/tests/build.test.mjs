import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;

test('build gera home, categorias, produtos, divulgação, sitemap e robots', () => {
  const out = mkdtempSync(join(tmpdir(), 'affiliate-template-'));
  execFileSync('node', [join(root, 'scripts/build.mjs'), '--out', out], { encoding: 'utf8' });
  for (const file of [
    'index.html', 'categorias/index.html', 'categorias/casa-cozinha/index.html',
    'produto/organizador-de-gavetas-modular/index.html', 'legal/afiliados/index.html',
    '404.html', 'sitemap.xml', 'robots.txt', 'styles.css',
  ]) assert.ok(existsSync(join(out, file)), file);
  // Produto pendente não publica.
  assert.ok(!existsSync(join(out, 'produto/produto-em-revisao/index.html')));
  const home = readFileSync(join(out, 'index.html'), 'utf8');
  assert.ok(home.includes('links de afiliado'));
  assert.ok(readFileSync(join(out, 'sitemap.xml'), 'utf8').includes('/produto/organizador-de-gavetas-modular/'));
});

test('build --real recusa o catálogo de demonstração', () => {
  const out = mkdtempSync(join(tmpdir(), 'affiliate-template-real-'));
  assert.throws(() => execFileSync('node', [join(root, 'scripts/build.mjs'), '--out', out, '--real'],
    { encoding: 'utf8', stdio: 'pipe' }));
});
