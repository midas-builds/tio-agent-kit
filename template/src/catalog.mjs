// Validador do contrato do catálogo (schema_version 1). Sem dependências.
// Regra central: só produto "approved" publica; dado ausente nunca é inventado.
export const SUPPORTED_SCHEMA_VERSION = 1;
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const STATUSES = ['draft', 'pending', 'approved', 'rejected'];
const AVAILABILITIES = ['in_stock', 'out_of_stock', 'unknown'];
const KNOWN_FIELDS = new Set([
  'id', 'slug', 'title', 'description', 'category', 'image_url', 'price_brl',
  'previous_price_brl', 'discount_percent', 'affiliate_url', 'store', 'rating',
  'review_count', 'sales_count', 'availability', 'status', 'featured', 'tags',
  'updated_at', 'is_demo', 'verified_at', 'editorial_tip', 'price_history',
]);

export class CatalogError extends Error {}

export const isIsoDate = (v) => typeof v === 'string' && ISO_RE.test(v) && !Number.isNaN(Date.parse(v));

export function hostAllowed(hostname, allowed) {
  const h = hostname.toLowerCase();
  return allowed.some((a) => h === a || h.endsWith(`.${a}`));
}

/** Link de afiliado: só https, sem credenciais embutidas, host na lista de permissão. */
export function isValidAffiliateUrl(value, allowedHosts) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password && hostAllowed(u.hostname, allowedHosts);
  } catch { return false; }
}

/** Imagem: caminho local (/...) ou https. Nunca data:/javascript:. */
export function isValidImageUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password;
  } catch { return false; }
}

const isMoney = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 1_000_000
  && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const cleanText = (v, max) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null);
const isCount = (v) => v === null || (Number.isInteger(v) && v >= 0);

function validateProduct(raw, index, opts, warnings) {
  const label = `produto[${index}]${raw && typeof raw.id === 'string' ? ` (${raw.id})` : ''}`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { errors: [`${label}: não é um objeto`] };
  if (!STATUSES.includes(raw.status)) return { errors: [`${label}: status inválido (use ${STATUSES.join(', ')})`] };
  // Não aprovados nunca publicam e não geram erro (rascunho pode estar incompleto).
  if (raw.status !== 'approved') return { errors: [], notApproved: true };

  const errors = [];
  for (const key of Object.keys(raw)) {
    if (!KNOWN_FIELDS.has(key)) warnings.push(`${label}: campo desconhecido "${key}" ignorado`);
  }
  if (typeof raw.id !== 'string' || !ID_RE.test(raw.id)) errors.push(`${label}: id inválido`);
  if (typeof raw.slug !== 'string' || raw.slug.length > 100 || !SLUG_RE.test(raw.slug)) errors.push(`${label}: slug inválido (a-z, 0-9 e hífens)`);
  const title = cleanText(raw.title, 160);
  if (!title || title.length < 3) errors.push(`${label}: title obrigatório (3 a 160 caracteres)`);
  if (raw.description != null && !cleanText(raw.description, 1500)) errors.push(`${label}: description inválida (máx. 1500 caracteres)`);
  if (!cleanText(raw.category, 60)) errors.push(`${label}: category obrigatória (máx. 60 caracteres)`);
  if (!cleanText(raw.store, 60)) errors.push(`${label}: store obrigatória`);
  if (raw.image_url != null && !isValidImageUrl(raw.image_url)) errors.push(`${label}: image_url inválida (use caminho local "/..." ou https)`);
  if (raw.affiliate_url != null && !isValidAffiliateUrl(raw.affiliate_url, opts.affiliateHosts)) {
    errors.push(`${label}: affiliate_url inválida (https + host permitido em site.config.json)`);
  }

  const price = raw.price_brl ?? null;
  const prev = raw.previous_price_brl ?? null;
  const disc = raw.discount_percent ?? null;
  if (price !== null && !isMoney(price)) errors.push(`${label}: price_brl inválido (número > 0 com até 2 casas)`);
  if (prev !== null && !isMoney(prev)) errors.push(`${label}: previous_price_brl inválido`);
  if (prev !== null && price === null) errors.push(`${label}: previous_price_brl sem price_brl`);
  if (prev !== null && price !== null && prev <= price) errors.push(`${label}: previous_price_brl deve ser maior que price_brl`);
  if (disc !== null && (!Number.isInteger(disc) || disc < 1 || disc > 99)) errors.push(`${label}: discount_percent deve ser inteiro de 1 a 99`);
  if (disc !== null && (price === null || prev === null)) errors.push(`${label}: discount_percent exige price_brl e previous_price_brl`);
  if (disc !== null && price !== null && prev !== null && Math.abs(disc - Math.round((1 - price / prev) * 100)) > 1) {
    errors.push(`${label}: discount_percent não bate com os preços`);
  }

  if (raw.rating != null && (typeof raw.rating !== 'number' || raw.rating < 0 || raw.rating > 5)) errors.push(`${label}: rating deve estar entre 0 e 5`);
  if (!isCount(raw.review_count ?? null)) errors.push(`${label}: review_count deve ser inteiro >= 0 ou null`);
  if (!isCount(raw.sales_count ?? null)) errors.push(`${label}: sales_count deve ser inteiro >= 0 ou null`);
  if (!AVAILABILITIES.includes(raw.availability)) errors.push(`${label}: availability inválida (use ${AVAILABILITIES.join(', ')})`);
  if (!isIsoDate(raw.updated_at)) errors.push(`${label}: updated_at deve ser ISO 8601`);
  if (raw.verified_at != null && !isIsoDate(raw.verified_at)) errors.push(`${label}: verified_at deve ser ISO 8601 ou null`);
  if (raw.editorial_tip != null && !cleanText(raw.editorial_tip, 280)) errors.push(`${label}: editorial_tip inválida (máx. 280 caracteres)`);
  if (typeof raw.featured !== 'boolean') errors.push(`${label}: featured deve ser boolean`);
  if (typeof raw.is_demo !== 'boolean') errors.push(`${label}: is_demo deve ser boolean`);
  if (opts.forbidDemo && raw.is_demo) errors.push(`${label}: produto de demonstração proibido no catálogo real`);
  if (!Array.isArray(raw.tags) || raw.tags.some((t) => !cleanText(t, 40))) errors.push(`${label}: tags deve ser lista de textos curtos`);

  const history = raw.price_history ?? [];
  if (!Array.isArray(history)) errors.push(`${label}: price_history deve ser lista`);
  else {
    let last = '';
    for (const point of history) {
      if (!point || !DATE_RE.test(point.date ?? '') || !isMoney(point.price_brl)) { errors.push(`${label}: price_history com ponto inválido`); break; }
      if (point.date < last) { errors.push(`${label}: price_history fora de ordem crescente`); break; }
      last = point.date;
    }
  }

  return errors.length ? { errors } : { errors: [], product: raw };
}

/**
 * @param {unknown} data catálogo parseado
 * @param {{affiliateHosts: string[], forbidDemo?: boolean}} opts
 * @returns {{products: object[], errors: string[], warnings: string[], skipped: {notApproved: number}}}
 */
export function validateCatalog(data, opts) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new CatalogError('catálogo: raiz deve ser um objeto');
  if (data.schema_version !== SUPPORTED_SCHEMA_VERSION) throw new CatalogError(`catálogo: schema_version deve ser ${SUPPORTED_SCHEMA_VERSION}`);
  if (!isIsoDate(data.generated_at)) throw new CatalogError('catálogo: generated_at deve ser ISO 8601');
  if (!Array.isArray(data.products)) throw new CatalogError('catálogo: products deve ser uma lista');

  const warnings = [];
  const errors = [];
  const products = [];
  let notApproved = 0;
  data.products.forEach((raw, i) => {
    const res = validateProduct(raw, i, opts, warnings);
    errors.push(...res.errors);
    if (res.notApproved) notApproved += 1;
    if (res.product) products.push(res.product);
  });
  for (const field of ['id', 'slug']) {
    const seen = new Set();
    for (const p of products) {
      if (seen.has(p[field])) errors.push(`catálogo: ${field} duplicado "${p[field]}"`);
      seen.add(p[field]);
    }
  }
  return { products, errors, warnings, skipped: { notApproved } };
}
