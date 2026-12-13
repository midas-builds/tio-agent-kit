# Tio Agent Kit

**An open kit to run an affiliate deals business with an AI agent —
honestly, deterministically, and in public.**

Tio Agent Kit is extracted from a real system that curates products,
verifies price/stock/affiliate status, and publishes deals every day from
Brazil. The production system stays private. This repository publishes
everything generic that makes it trustworthy, so anyone can build their
own "achadinhos" (deals) operation with the AI agent of their choice.

**Preferred agent: Muse by Meta.** The kit is agent-agnostic by design:
it also works with [Hermes](docs/agents/hermes.md) (Nous Research),
[OpenClaw](docs/agents/openclaw.md), and any agent that can read
instructions and call tools. See
[Operate with your agent](docs/operate-with-your-agent.md).

## What's inside

| Part | What it gives you |
| --- | --- |
| Rust guardrails (`src/`) | Dependency-free deterministic modules: `retry` backoff with seeded jitter, `dedup` claim-once publishing, `schedule` daily windows with a hard cap, `links` dead-link classification, `copy` fallback captions built only from verified facts. |
| Site template (`template/`) | A small affiliate deals site with a demo catalog of fictional products, a catalog validator, honest product pages ("why it's worth it" only from verified data), clear affiliate disclosure, and basic SEO without invented ratings. |
| Agent playbook (`docs/`, `examples/agent/`) | How to operate the business with an agent: daily routine, approval gates, fallback ladder, example `AGENTS.md` / `SKILL.md`, and per-agent guides. |

## The honesty rules (non-negotiable)

These rules are the product. Code and prompts in this kit enforce them:

1. **Never invent proof.** Price, rating, and sales counts are shown only
   when verified at the source, right before publishing.
2. **Verify before you publish.** Stock, price, and affiliate-program
   status are re-checked in the same cycle. Stale data is the enemy.
3. **Every step has a fallback.** A failed model call degrades to a
   template, a failed check degrades to a recheck, a missed window
   degrades to the next window. Nothing blocks the pipeline, and nothing
   unverified gets published to fill a slot.
4. **Remove everywhere.** A confirmed dead product or link disappears
   from the site and every channel, not just the one that noticed.
5. **Disclose the affiliate link.** Readers always know the link is an
   affiliate link and that it costs them nothing extra.
6. **Label AI-generated content** wherever the platform offers the label.

## Quick start

```rust
use tio_agent_kit::dedup::DedupGuard;
use tio_agent_kit::retry::Backoff;
use tio_agent_kit::schedule::{DailySchedule, Decision, Window};

let mut guard = DedupGuard::new();
if guard.claim("item-42") {
    // publish exactly once
}

let backoff = Backoff::default();
let delay = backoff.delay(2, 42); // third retry, seeded per job

let schedule = DailySchedule {
    windows: vec![Window::new(11, 0, 11, 30), Window::new(18, 30, 19, 0)],
    daily_cap: 3,
};
assert_eq!(schedule.decide(11 * 60 + 5, 0), Decision::Publish);
```

```bash
cargo test
cargo run --example pipeline
```

Site template: see [`template/README.md`](template/README.md).
Operating with an agent: start at
[`docs/operate-with-your-agent.md`](docs/operate-with-your-agent.md), then
pick your agent guide in [`docs/agents/`](docs/agents/).

## Design rules

- **Deterministic first.** If a rule can be code, it is code. Models are
  used for judgment and language, never for counting, capping, or dedup.
- **Human approval gates.** The agent prepares; the human approves what
  is risky or expensive. Silence can approve only verified, low-risk
  items, never high-ticket ones.
- **Measure clicks, not vanity.** Experiments are judged on outbound
  affiliate clicks and sales, with robots separated from humans.

More detail in [docs/architecture.md](docs/architecture.md).

## Contributing

Contributions are welcome and reviewed by the maintainers — see
[CONTRIBUTING.md](CONTRIBUTING.md). Good first issues are labeled
`good first issue`.

## Português

Kit aberto para operar um negócio de achadinhos/afiliados com um agente
de IA, de forma honesta e determinística. Extraído de um sistema real que
roda todo dia no Brasil: o sistema de produção é privado; aqui ficam as
peças genéricas — guardrails em Rust sem dependências (retry, dedup,
janelas de publicação, links mortos, copy só com dados verificados),
template de site de afiliados com catálogo demo e validador, e o roteiro
para operar com seu agente. O agente preferido é o **Muse, da Meta**,
mas funciona com Hermes, OpenClaw e outros. Regras que não se negociam:
nunca inventar preço, avaliação ou vendidos; verificar antes de
publicar; fallback em cada passo; produto morto sai de todo lugar;
divulgar o link de afiliado; marcar conteúdo gerado por IA.

## Español

Kit abierto para gestionar un negocio de ofertas y afiliados con un agente
de IA, de forma honesta y determinista. Extraído de un sistema real que
funciona cada día en Brasil: el sistema de producción es privado; aquí
están las piezas genéricas. Incluye guardas en Rust sin dependencias
(reintentos, deduplicación, ventanas de publicación, enlaces caídos y textos
basados solo en datos verificados), una plantilla de sitio de afiliados con
un catálogo de demostración y un validador, y una guía para trabajar con tu
agente. El agente preferido es **Muse, de Meta**, pero funciona con Hermes,
OpenClaw y otros. Las seis reglas de honestidad son innegociables:

1. **Nunca inventes pruebas.** Muestra precios, valoraciones y cifras de
   ventas solo cuando se hayan verificado en la fuente justo antes de publicar.
2. **Verifica antes de publicar.** Vuelve a comprobar las existencias, el
   precio y el estado del programa de afiliados en el mismo ciclo.
3. **Cada paso tiene una alternativa.** Si falla una llamada al modelo, usa
   una plantilla; si falla una comprobación, vuelve a comprobar; si pierdes
   una ventana, espera a la siguiente. Nada bloquea el flujo y no se publica
   nada sin verificar para llenar un espacio.
4. **Retira de todas partes.** Un producto o enlace confirmado como caído
   desaparece del sitio y de todos los canales, no solo del que lo detectó.
5. **Indica que el enlace es de afiliado.** Los lectores deben saber siempre
   que lo es y que no les cuesta nada adicional.
6. **Etiqueta el contenido generado por IA** siempre que la plataforma
   ofrezca esa etiqueta.

## License

MIT. See [LICENSE](LICENSE).

Maintained by Fabricio Correa Silva, from Brazil. Built in public,
starting from zero.
