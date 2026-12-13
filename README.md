# tio-engine-oss

Small, dependency-free Rust utilities for agentic automation pipelines,
extracted and generalized from a production system that runs scheduled
content pipelines end to end, every day, from Brazil.

The production system stays private. This repository publishes the generic
building blocks that make it reliable, so other people building agents and
scheduled pipelines can reuse them.

## Why these pieces

Automation fails in boring ways: a flaky API, the same item published twice,
a backlog bursting out after an outage, a dead link staying live for weeks,
copy that invents numbers when the model is down. Each module here is the
deterministic guardrail for one of those failures.

| Module | Problem it solves |
| --- | --- |
| `retry` | Exponential backoff with a cap and deterministic, seed-based jitter, so retries spread out instead of syncing up. |
| `dedup` | A claim-once guard with key normalization, so near-duplicates never publish twice. |
| `schedule` | Daily publishing windows plus a hard cap. Missed windows are skipped, never replayed as a burst. |
| `links` | Classification of link-check results: gone means remove everywhere, a network blip means recheck later, never delete on a 5xx. |
| `copy` | Deterministic fallback captions built only from verified fields. Weak or missing proof is omitted, never invented. |

Everything is pure and synchronous: no network, no clock, no async runtime,
no dependencies. That makes the logic trivial to unit-test and safe to embed
in any pipeline, agent loop, or cron-driven worker.

## Usage

```rust
use tio_engine_oss::dedup::DedupGuard;
use tio_engine_oss::retry::Backoff;
use tio_engine_oss::schedule::{DailySchedule, Decision, Window};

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

Run the tests and the end-to-end example:

```bash
cargo test
cargo run --example pipeline
```

## Design rules

- **Deterministic first.** If a rule can be code, it is code. Models are
  used for judgment and language, never for counting, capping, or dedup.
- **Every step has a fallback.** A failed model call degrades to a template,
  a failed check degrades to a recheck, a missed window degrades to the
  next window. Nothing blocks the whole pipeline.
- **Never invent proof.** Ratings, sales, and prices are shown only when
  verified and above a quality bar.
- **Remove everywhere.** When something is confirmed gone, it disappears
  from every surface, not just the one that noticed.

More detail in [docs/architecture.md](docs/architecture.md).

## Português

Utilitários Rust pequenos e sem dependências para pipelines de automação
agêntica, extraídos de um sistema real que roda todo dia no Brasil: retry
com backoff, deduplicação, janelas diárias de publicação com teto,
classificação de links mortos e copy de reserva feita só com dados
verificados. O sistema de produção é privado; aqui ficam as peças genéricas
que garantem a confiabilidade dele, para quem mais estiver construindo
agentes e automações.

## License

MIT. See [LICENSE](LICENSE).

Maintained by Fabricio Correa Silva, from Brazil.
