# Running the kit with Hermes Agent (Nous Research)

> **PT-BR:** guia curto e adaptável. Hermes muda rápido — confira comandos e
> caminhos na documentação oficial antes de confiar neles.

[Hermes Agent](https://github.com/nousresearch/hermes-agent/) is an
open-source (MIT) AI agent built by Nous Research that you install on your
own computer or server and connect to a model of your choice. It runs as a
CLI/terminal UI and can also run a gateway so you can talk to it from chat
apps. Its distinguishing feature is a built-in learning loop: it keeps
persistent memory across sessions and can save reusable workflows as skills
it writes and improves over time.

## How Hermes receives instructions

Based on the sources below (check the official docs for your version):

- **Skills are Markdown files.** A skill is a folder containing a `SKILL.md`
  with YAML frontmatter (`name`, `description`) followed by Markdown
  instructions, optionally with `references/`, `templates/`, or `scripts/`
  subfolders. Skills live under `~/.hermes/skills/`. Hermes loads only the
  skill names/descriptions at session start and pulls in the full text when
  a task needs that skill (progressive disclosure).
- **Memory is small Markdown files.** `MEMORY.md` (the agent's notes:
  environment facts, conventions, lessons) and `USER.md` (who you are and
  how you like to work) live under `~/.hermes/memories/` and are injected
  into the system prompt at session start.
- **Persona/identity** is kept in a `SOUL.md` file you can edit by hand.
- Hermes can also *create* skills itself after a non-trivial task, and you
  can ask it to save a workflow you just walked through as a skill. Review
  agent-written skills before trusting them — a mistake saved as a skill is
  reused faithfully.

## Mapping this kit onto Hermes (example, adaptable)

1. **Standing rules → memory + persona.** Put the short version of the
   honesty rules (never invent price/rating/sold count; verify before
   publishing; disclose affiliate links; mark AI-generated content; dead
   product removed everywhere) where Hermes will see them every session —
   for example in `USER.md`/`MEMORY.md` or your `SOUL.md`, adapted to your
   version's file layout. Keep them short; these files are intentionally
   small.
2. **Curation workflow → a skill.** Copy
   [`../../examples/agent/SKILL.md`](../../examples/agent/SKILL.md) into a
   skill folder under `~/.hermes/skills/` (for example
   `~/.hermes/skills/honest-curation/SKILL.md`), keeping the frontmatter
   `name` matching the folder. Adapt paths/tool names to your setup.
3. **Operating contract → a project file.** Keep
   [`../../examples/agent/AGENTS.md`](../../examples/agent/AGENTS.md) in your
   project folder and point Hermes at it at the start of a session (or ask
   it to read it), since Hermes' always-loaded surface is its memory/persona
   files rather than a repo `AGENTS.md`. This is an adaptable example, not a
   documented Hermes convention.
4. **Daily routine → prompts or scheduled jobs.** Start with the prompts in
   [`../../examples/agent/rotina-diaria.md`](../../examples/agent/rotina-diaria.md)
   manually. Hermes has a built-in scheduler/cron according to its docs;
   only schedule a step after it is stable manually, and keep the human
   approval gate.
5. **Secrets stay out.** Hermes runs real terminal commands on your machine.
   Keep credentials in a password manager / environment managed outside the
   repo, never in `SKILL.md`, memory files, or chat. Review skills and
   scheduled jobs like code.

## Cautions specific to a self-learning agent

- Audit skills Hermes writes for itself, especially any that touch
  publishing. The honesty rules must survive every skill rewrite: if a
  learned shortcut skips verification or disclosure, delete or fix the skill.
- Memory files are small and summarized; do not rely on them as the only
  copy of your rules. Keep the canonical `AGENTS.md`/`SKILL.md` in your
  project, under version control.

## Sources

- Hermes Agent repository (Nous Research): https://github.com/nousresearch/hermes-agent/
- Better Stack community guide — persistent memory, dynamic skills, self-improvement: https://betterstack.com/community/guides/ai/hermes-agent/
- Field guide checked against the live docs — skills/memory file layout: https://guides.kno2gether.com/hermes-agent-field-guide/
- Terminal Skills summary — memory layer, skills, identity file: https://terminalskills.io/skills/hermes-agent

> Commands and paths above are examples from these sources at writing time.
> Hermes changes quickly; verify against the official documentation linked
> from its repository before relying on any of them.
