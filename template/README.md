# Template de site de achadinhos (afiliados)

Site estático leve para curadoria de ofertas com links de afiliado: catálogo em
JSON, validador sem dependências e gerador HTML em Node puro. Sem framework e
sem `npm install` — só Node 20+.

> Por que não Astro/framework? Este template prioriza rodar em qualquer lugar,
> ser auditável por um agente de IA e publicar de graça em hospedagem estática.
> Se o projeto crescer (busca, guias em Markdown, imagens otimizadas), migrar
> para Astro reaproveitando o mesmo contrato de catálogo é o caminho natural:
> o validador e as regras de honestidade abaixo continuam valendo.

## Rodar localmente

```bash
node scripts/validate.mjs catalog.example.json   # valida o catálogo de exemplo
node scripts/build.mjs                           # gera dist/
npm test                                         # testes (node:test)
python3 -m http.server -d dist 8000              # prévia em http://localhost:8000
```

## Personalizar

1. **`site.config.json`** — nome, tagline, URL pública e `affiliateHosts`
   (lista de hosts permitidos nos links de afiliado; só esses passam na
   validação).
2. **`catalog.json`** (crie o seu a partir de `catalog.example.json`) — seus
   produtos reais, com `is_demo: false`. Build de produção:

   ```bash
   node scripts/build.mjs --catalog catalog.json --real
   ```

   A flag `--real` recusa qualquer produto de demonstração no catálogo.

## Contrato do catálogo (schema_version 1)

Cada produto tem: `id`, `slug`, `title`, `description`, `category`,
`image_url`, `price_brl`, `previous_price_brl`, `discount_percent`,
`affiliate_url`, `store`, `rating`, `review_count`, `sales_count`,
`availability` (`in_stock` | `out_of_stock` | `unknown`), `status`
(`draft` | `pending` | `approved` | `rejected`), `featured`, `tags`,
`updated_at`, `is_demo`, `verified_at`, `editorial_tip` e `price_history`.

Regras que o validador impõe:

- **Só `status: "approved"` publica.** Rascunhos são ignorados, sem erro.
- Link de afiliado: apenas `https`, sem credenciais embutidas e com host na
  lista `affiliateHosts`. Imagem: caminho local ou `https`.
- Desconto precisa bater com os preços; histórico de preço em ordem crescente.
- Campo desconhecido gera aviso (não quebra), para o contrato evoluir.

## Regras de honestidade (não remova)

- **Divulgação de afiliado visível** na home, em cada produto (perto do botão)
  e em `/legal/afiliados/`. Links de compra usam
  `rel="sponsored nofollow noopener"`.
- **Nada inventado:** o bloco "por que vale a pena" só usa frases da descrição
  real e dados do catálogo (nota, vendidos, desconto, data de verificação).
  Sem dado, sem afirmação — nunca prometa cupom, frete grátis ou escassez que
  você não verificou.
- **SEO sem mentira:** JSON-LD `Product` só inclui `aggregateRating` com nota
  **e** contagem de avaliações reais, `offers` só com preço real + link, e
  `availability` é omitida quando desconhecida. Preço de demonstração nunca
  vai para meta description nem para dados estruturados.
- Preço e estoque mudam: mantenha `verified_at` atualizado conferindo link e
  preço antes de publicar (ideal: rotina automática de verificação).

## Deploy no Cloudflare Pages (grátis)

1. Suba esta pasta para um repositório Git (GitHub/GitLab) ou use upload direto.
2. No painel da Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**
   e selecione o repositório.
3. Configuração de build:
   - **Build command:** `node scripts/build.mjs --catalog catalog.json --real`
   - **Build output directory:** `dist`
   - Variável de ambiente `NODE_VERSION=20` (ou mais recente).
4. Publique, confira a URL `*.pages.dev` gerada e só então conecte seu domínio
   em **Custom domains**. Atualize `url` em `site.config.json` para o domínio
   final (canonical, sitemap e JSON-LD dependem disso) e faça novo deploy.

Qualquer hospedagem de arquivos estáticos serve (Netlify, GitHub Pages etc.):
basta publicar o conteúdo de `dist/`.

## Estrutura

```
catalog.example.json   catálogo fictício de demonstração
site.config.json       nome, URL e hosts de afiliado permitidos
src/catalog.mjs        validador do contrato (sem dependências)
src/render.mjs         HTML, SEO, JSON-LD e bloco "por que vale a pena"
scripts/build.mjs      gera dist/ (home, categorias, produtos, legal, sitemap)
scripts/validate.mjs   valida um catálogo sem gerar o site
assets/styles.css      estilo mínimo
tests/                 node:test — catálogo, renderização e build
```
