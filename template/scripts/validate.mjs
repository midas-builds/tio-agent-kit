// Uso: node scripts/validate.mjs [catalogo.json] [--real]
// --real proíbe produtos de demonstração (is_demo) no catálogo de produção.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CatalogError, validateCatalog } from '../src/catalog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const forbidDemo = args.includes('--real');
const file = args.find((a) => !a.startsWith('--')) ?? join(root, 'catalog.example.json');
if (!existsSync(file)) { console.error(`✖ Arquivo não encontrado: ${file}`); process.exit(1); }

try {
  const site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));
  const res = validateCatalog(JSON.parse(readFileSync(file, 'utf8')), {
    affiliateHosts: site.affiliateHosts, forbidDemo,
  });
  res.warnings.forEach((w) => console.warn(`⚠ ${w}`));
  if (res.errors.length) {
    res.errors.forEach((e) => console.error(`✖ ${e}`));
    console.error(`\n${res.errors.length} erro(s). Corrija o catálogo antes do build.`);
    process.exit(1);
  }
  console.log(`✔ ${file}: ${res.products.length} produto(s) publicável(is), ${res.skipped.notApproved} não aprovado(s) ignorado(s), ${res.warnings.length} aviso(s).`);
} catch (e) {
  console.error(`✖ ${e instanceof CatalogError ? e.message : e.message}`);
  process.exit(1);
}
