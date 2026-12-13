# Contributing to Tio Agent Kit

Thanks for helping build an honest, agent-operated affiliate kit.
Contributions are welcome from humans and from AI agents working with a
human who takes responsibility for the change.

## How it works

1. **Open an issue first** for anything beyond a typo or a small fix, so
   we agree on the shape before code is written.
2. Fork, branch, and keep the change focused. One concern per pull
   request.
3. Run the tests: `cargo test` for the Rust guardrails, and the template
   tests described in `template/README.md`.
4. Open the pull request. Maintainers review and authorize every merge —
   nothing lands without review, and that is by design: this kit makes
   honesty claims, so changes that touch verification, copy, or
   disclosure get extra scrutiny.

## Ground rules

- **Never invent proof.** No example, template, or test fixture may show
  a price, rating, or sales count as if it were real unless it is
  clearly fictional demo data.
- **Deterministic first.** Prefer plain code over model calls for
  counting, capping, dedup, and scheduling.
- **Every step has a fallback.** New pipeline steps must say what
  happens when they fail.
- **No secrets, ever.** No tokens, cookies, account handles, or private
  operational details in code, docs, issues, or fixtures.
- **Agent-agnostic.** Muse by Meta is the preferred agent, but changes
  must not lock the kit to a single vendor. Per-agent guides live in
  `docs/agents/`.
- Keep dependencies at zero for the Rust crate unless an issue agrees
  otherwise.

## Good first contributions

Issues labeled `good first issue` are scoped for newcomers: a new agent
guide, a template category page, accessibility fixes, translations, or
an extra catalog example.

## Language

English is the main language of the repo; Portuguese (pt-BR) sections and
issues are welcome. Be kind in either language — see
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
