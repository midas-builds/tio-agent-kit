# Running the kit with OpenClaw

> **PT-BR:** guia curto e adaptável. Confira comandos e caminhos na
> documentação oficial do OpenClaw para a sua versão.

OpenClaw is an open-source, self-hosted personal AI assistant / agent
gateway that you run on your own devices. A local-first Gateway process is
the control plane for sessions, channels (chat apps such as WhatsApp,
Telegram, Slack, Discord, and others), tools, and events; the assistant
answers you on the channels you already use. It is model-agnostic and keeps
its state in files you can read and back up.

## How OpenClaw receives instructions

Based on the sources below (check the official docs for your version):

- **Workspace Markdown files are the instructions.** The agent workspace
  (default `~/.openclaw/workspace`) holds files such as:
  - `AGENTS.md` — the primary operating contract: operating rules, memory
    management, behavior rules. Loaded at the start of every session.
  - `SOUL.md` — persona, voice, boundaries, tone.
  - `USER.md` — who you are and your preferences.
  - `TOOLS.md`, `IDENTITY.md` — local tool notes and identity, where present.
- **Skills are folders with `SKILL.md`.** A skill lives in
  `skills/<name>/SKILL.md` inside the workspace (workspace skills take
  precedence on name conflicts with managed/bundled ones), with YAML
  frontmatter (`name`, `description`) plus Markdown instructions. The agent
  loads a skill's full instructions only when a task calls for it.
- **Config and state are separate from instructions.** Gateway config lives
  outside the workspace (for example `~/.openclaw/openclaw.json`); keep
  secrets there or in a password manager, never in workspace Markdown.
- Because OpenClaw connects to real messaging surfaces, treat inbound
  messages as untrusted input, and keep pairing/allowlist and approval
  settings tight.

## Mapping this kit onto OpenClaw (example, adaptable)

1. **Operating contract → workspace `AGENTS.md`.** Adapt
   [`../../examples/agent/AGENTS.md`](../../examples/agent/AGENTS.md) into
   your OpenClaw workspace `AGENTS.md` (merge with any existing rules rather
   than overwriting blindly). This is the file OpenClaw loads every session,
   so the honesty rules belong here.
2. **Persona/boundaries → `SOUL.md`.** Put voice and hard boundaries there
   (for example: "never publish without approval; never invent product
   facts"), keeping detailed procedure in `AGENTS.md`/skills.
3. **Curation workflow → a workspace skill.** Copy
   [`../../examples/agent/SKILL.md`](../../examples/agent/SKILL.md) to
   `skills/honest-curation/SKILL.md` in the workspace, keeping the
   frontmatter `name` matching the folder.
4. **Daily routine → prompts, then automation.** Start with the prompts in
   [`../../examples/agent/rotina-diaria.md`](../../examples/agent/rotina-diaria.md)
   over whichever channel you talk to OpenClaw on. Only move a step to
   scheduled/automated runs after it is stable manually, and keep the human
   approval gate — especially because the same gateway can reach real chat
   channels.
5. **Publishing safety.** Confirm the target account/channel before any
   send. A ready-to-post pack for the human remains the fallback when an
   official API path is unavailable or a platform's rules make automation
   risky.

## Cautions

- Back up the workspace (it is your agent's instructions and memory) in a
  private repository, separately from secrets and mutable state.
- Review third-party skills before installing them: a skill is instructions
  your agent will follow, and workspace skills win name conflicts.
- Keep the Gateway bound to loopback unless you have deliberately set up
  authenticated remote access, per the official security guidance.

## Sources

- Guild guide to OpenClaw agents — workspace files and skills: https://docs.guild.ai/guide/openclaw-agents
- Platform spec summary verified against the official docs — `AGENTS.md` + `SOUL.md`, workspace layout, skill precedence: https://docs.gald3r.ai/6/reference/platforms/openclaw/
- OpenClaw guide (gateway, channels, agents, skills, security), adapted from the official documentation: https://globalinfinity.ai/ai-agent-tools/openclaw
- Agent runtime notes — workspace files injected at session start, skill locations: https://docs.claw.so/engine/concepts/agent/

> Paths and behaviors above are examples from these sources at writing time.
> Verify against the official OpenClaw documentation for your version before
> relying on them, and do not copy install/update commands from third-party
> guides without checking them first.
