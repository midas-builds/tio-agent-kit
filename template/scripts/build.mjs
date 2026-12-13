// Gera o site estático em dist/ a partir do catálogo validado.
// Uso: node scripts/build.mjs [--catalog catalog.json] [--config site.config.json] [--out dist] [--real]
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCatalog } from '../src/catalog.mjs';
import {
  paths, render404, renderCategoriesIndex, renderCategory, renderDisclosure,
  renderHome, renderProduct, renderRobots, renderSitemap, slugify,
} from '../src/render.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const catalogFile = opt('catalog', join(root, 'catalog.example.json'));
const configFile = opt('config', join(root, 'site.config.json'));
const outDir = opt('out', join(root, 'dist'));
const forbidDemo = args.includes('--real');

const site = JSON.parse(readFileSync(configFile, 'utf8'));
const catalog = JSON.parse(readFileSync(catalogFile, 'utf8'));
const res = validateCatalog(catalog, { affiliateHosts: site.affiliateHosts, forbidDemo });
res.warnings.forEach((w) => console.warn(`⚠ ${w}`));
if (res.errors.length) {
  res.errors.forEach((e) => console.error(`✖ ${e}`));
  console.error(`\n${res.errors.length} erro(s). Corrija o catálogo antes do build.`);
  process.exit(1);
}

const write = (relPath, content) => {
  const file = join(outDir, relPath);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};

const products = res.products;
write('index.html', renderHome(site, products));
write('categorias/index.html', renderCategoriesIndex(site, products));
for (const category of [...new Set(products.map((p) => p.category))]) {
  write(`categorias/${slugify(category)}/index.html`,
    renderCategory(site, category, products.filter((p) => p.category === category)));
}
for (const p of products) write(`produto/${p.slug}/index.html`, renderProduct(site, p));
write('legal/afiliados/index.html', renderDisclosure(site));
write('404.html', render404(site));
write('sitemap.xml', renderSitemap(site, products));
write('robots.txt', renderRobots(site));
copyFileSync(join(root, 'assets/styles.css'), join(outDir, 'styles.css'));

console.log(`✔ Build em ${outDir}: ${products.length} produto(s), ${res.skipped.notApproved} não aprovado(s) ignorado(s). Home: ${paths.home}`);
