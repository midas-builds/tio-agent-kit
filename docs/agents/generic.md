# Running the kit with any other agent

> **PT-BR:** se o seu agente lê Markdown e usa ferramentas, ele provavelmente
> consegue operar o kit. O que muda é onde você coloca as instruções.

Tio Agent Kit is agent-agnostic. [Muse](muse.md) is preferred, and
[Hermes](hermes.md) and [OpenClaw](openclaw.md) have their own guides, but
the operating model in
[`../operate-with-your-agent.md`](../operate-with-your-agent.md) only needs
an agent that can:

1. **Read standing instructions** — a context/rules file, a system prompt, a
   project instruction file, or at minimum a long first message you paste
   each session.
2. **Read sources** — web pages, feeds, or APIs — and cite what it read with
   timestamps instead of answering from memory.
3. **Use tools or hand off cleanly** — run code / call APIs where available,
   or produce ready-to-post packs for the human when it cannot act directly.
4. **Remember or be reminded** — persistent memory is convenient, but a
   version-controlled `AGENTS.md` + daily log you paste or attach works too.

## The portable core: `AGENTS.md` + `SKILL.md`

Two Markdown conventions are widely supported across agents:

- **`AGENTS.md`** — a plain-Markdown operating contract for the project:
  rules, roles, approval gates, fallback ladder. Many agents load it (or a
  similarly named rules file) automatically; if yours does not, paste or
  attach it at the start of each session. Example:
  [`../../examples/agent/AGENTS.md`](../../examples/agent/AGENTS.md).
- **`SKILL.md`** — the Agent Skills format: a folder containing `SKILL.md`
  with YAML frontmatter (`name` — lowercase letters, numbers, hyphens,
  matching the folder; `description` — what it does and when to use it)
  followed by Markdown instructions. Agents that support skills load only
  the name/description up front and the full text when a task matches
  (progressive disclosure). Example:
  [`../../examples/agent/SKILL.md`](../../examples/agent/SKILL.md).

If your agent supports neither, the same files still work as prompts: paste
`AGENTS.md` once, then paste the relevant section of `SKILL.md` when you ask
for curation work.

## Setup checklist (adaptable example)

- [ ] Copy and adapt `examples/agent/AGENTS.md`: your channels, categories,
      approval limits, disclosure format, timezone. Delete anything that
      does not apply; keep the honesty rules verbatim.
- [ ] Copy and adapt `examples/agent/SKILL.md` into wherever your agent
      loads skills from (or keep it as a paste-in prompt).
- [ ] Decide the approval channel: where the agent sends the approval list
      and where you say yes/no. No approval channel = no publishing.
- [ ] Decide the fallback for each publish step *before* you need it
      (official API → platform composer → ready-to-post pack → skip window).
- [ ] Put credentials in a password manager / the platform's secure vault.
      Never in `AGENTS.md`, skills, prompts, or the repo.
- [ ] Run the daily routine manually for a few days using
      [`../../examples/agent/rotina-diaria.md`](../../examples/agent/rotina-diaria.md),
      then automate only the stable, mechanical steps — ideally as
      deterministic code the agent supervises.

## If your agent is weaker, shrink the autonomy — not the honesty

- No browsing? The human supplies source links/screenshots; the agent works
  only from those and marks facts with source + time.
- No tool use? The agent prepares approval lists and ready-to-post packs;
  the human (or deterministic code) publishes.
- No memory? Keep the daily log in a file and re-attach `AGENTS.md` each
  session.
- In every case: never invent price/rating/sold count, verify before
  publishing, disclose affiliate links, mark AI-generated content, and
  remove dead products from everywhere.

## Sources

- Agent Skills `SKILL.md` format reference (frontmatter fields and rules):
  https://aiskillscentral.com/agent-skills/guides/skill-md-format-reference/
- Agent Skills guide — folder layout and progressive disclosure:
  https://butlermindhub.com/blogs/agent-skills-skill-md-guide
