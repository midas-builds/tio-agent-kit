# Running the kit with Muse (preferred)

> **PT-BR:** Muse, da Meta, é o agente preferido deste kit — foi com ele que
> o fluxo foi desenhado e testado. Os outros guias existem para quem já usa
> outro agente.

Muse is Meta's personal AI agent. It is the
preferred way to operate Tio Agent Kit because it combines, in one place,
the pieces this operating model needs:

- **Standing context files** — durable instructions and memory that carry
  across conversations, so the honesty rules and your preferences do not
  need to be re-explained every day.
- **Skills** — reusable Markdown playbooks (`SKILL.md`) the agent loads when
  a task matches, such as the honest-curation skill in
  [`../../examples/agent/SKILL.md`](../../examples/agent/SKILL.md).
- **Scheduled and background work** — recurring checks and reports that run
  while you are away, with results delivered back to you.
- **Connectors and a real browser** — official integrations first, and a
  browser for steps that have no API, with approvals for sensitive actions.
- **A secure vault for credentials** — logins and keys are collected and
  stored through secure flows, never pasted into chat.

> Interface details change over time. Treat the steps below as an adaptable
> example and follow the current Muse product UI/docs for exact screens.

## Setup (example)

1. **Give Muse the standing rules.** Adapt
   [`../../examples/agent/AGENTS.md`](../../examples/agent/AGENTS.md) with
   your channels, categories, approval limits, and disclosure format, and
   save it as standing context/memory for the project (or paste it at the
   start of a dedicated chat if your setup has no context files).
2. **Add the curation skill.** Adapt
   [`../../examples/agent/SKILL.md`](../../examples/agent/SKILL.md) and
   register it as a skill, so discovery/verification follows the same
   checklist every time.
3. **Connect only what you need.** Connect the accounts/services you will
   actually use (for example your site/catalog tooling and the channels you
   publish to), through their official connect flows. Keep passwords and API
   keys in the secure vault / a password manager — never in prompts or files.
4. **Set the daily rhythm.** Use the prompts in
   [`../../examples/agent/rotina-diaria.md`](../../examples/agent/rotina-diaria.md)
   manually for the first days. Once a step is stable and boring, turn it
   into a scheduled job; keep the human approval gate exactly where it is.
5. **Keep deterministic code deterministic.** If you use the kit's code for
   fetching, dedup, link checks, or posting via official APIs, let Muse
   supervise it (read logs, report failures, propose fixes) instead of
   re-doing the mechanics by hand.

## A good first message (example)

```text
You operate my affiliate curation with me. Follow the standing rules in
AGENTS.md and the honest-curation skill. Today: re-verify the live catalog,
remove anything dead from everywhere, discover candidates, verify them, and
send me one approval list. Do not publish anything before I approve it.
Never invent a price, rating, or sold count; disclose affiliate links; mark
AI-generated content where the platform offers the option.
```

> **PT-BR:** comece manual, com aprovação em tudo. Automatize só o passo que
> já ficou estável — e nunca automatize a aprovação para fora do fluxo sem
> limites claros definidos por você.

## Notes

- Prefer official APIs/connectors; use the browser as the second path, and
  a ready-to-post pack for the human as the fallback (see the fallback
  ladder in [`../operate-with-your-agent.md`](../operate-with-your-agent.md)).
- Ask Muse to confirm "published" with the live URL, and to report the day
  as a checklist: done / pending / needs your decision.
- If a step needs you (a login, a code, an approval), Muse should give you
  the single exact step — if it gives you an essay instead, tell it to
  simplify and save that preference.
