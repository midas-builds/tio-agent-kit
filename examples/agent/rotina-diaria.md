# Daily routine prompts (example)

> **PT-BR:** prompts de rotina diária, um por bloco do dia. Copie, adapte os
> horários/canais, e cole no seu agente — ou transforme cada bloco em tarefa
> agendada depois que ele estiver estável manual. A aprovação humana nunca
> sai do fluxo.

Adaptable example prompts for the operating model in
[`../../docs/operate-with-your-agent.md`](../../docs/operate-with-your-agent.md).
They assume the standing rules in [`AGENTS.md`](AGENTS.md) and the
[`SKILL.md`](SKILL.md) honest-curation skill are loaded. Replace
`[brackets]` with your setup. Times are examples — keep the order, change
the clock.

---

## 1. Morning health check

```text
Morning health check. Confirm: scheduled jobs ran, sessions/logins I depend
on are alive, and yesterday's log has no unresolved blocker. Re-verify the
live catalog (price, availability, link health, affiliate eligibility).
Remove or unpublish anything dead from everywhere and log each removal with
its reason. Report only: what you removed, what is broken, and the single
exact step you need from me, if any. If all is well, say so in one line.
```

## 2. Discover + verify + approval list

```text
Discover candidates in [categories] from primary sources, verify each one
(price, rating/sold count only if shown, availability, affiliate
eligibility, link health — with timestamps), and send me one compact
approval list: name, verified facts, source link, planned channel(s), risk
flags. At most [N] items, at most one per product type. Do not publish
anything. Never invent a price, rating, or sold count.
```

## 3. Publish window (approved items only)

```text
Publish the items I approved for [channel], re-verifying facts first if
they are more than [X hours] old. Include the affiliate disclosure
([format]) and mark AI-generated content where the platform offers the
option. Prefer the official API; if that path fails, descend the fallback
ladder and log which rung you used. Confirm each live URL and report them.
If a window is missed, skip it — do not burst-post to catch up.
```

## 4. Ready-to-post pack (fallback / human-posted channel)

```text
Prepare a ready-to-post pack for [channel] from today's approved items:
media attached, copy ready to paste, affiliate disclosure included, and the
product name I need to select/link in the app, if any. Keep it to one item
per pack so I can post it in about a minute. Do not post it yourself.
```

## 5. Midday status

```text
Midday status as a checklist: done / pending / needs my decision, with live
links for anything published and who did each item (you or the code). Flag
anything whose verified facts are going stale before the next publish
window.
```

## 6. Evening measure + log + tomorrow

```text
Close the day. Measure only what the platforms/program actually report
(clicks, orders/commissions, dead links) — never estimate metrics. Re-check
live links; remove anything dead from everywhere. Write today's log
(discovered, verified, approved, published with live URLs, removed,
fallbacks used, failures) and prepare tomorrow's candidate shortlist
(unverified is fine — verification happens tomorrow morning). End with:
what worked, what failed, and one permanent fix you propose, if any.
```

## 7. Weekly review (example)

```text
Weekly review from the daily logs: what published, what was removed and
why, which fallbacks kept recurring, and which products never performed.
Propose: retirements (with reasons, for my decision), one process fix to
make permanent, and any category/channel change worth testing. Do not
remove performing products or change rules without my approval.
```

---

> **PT-BR:** comece colando esses prompts manualmente por alguns dias. Só
> agende o bloco que já roda sem tropeçar — e mantenha o bloco 2 (aprovação)
> sempre com você no meio.
