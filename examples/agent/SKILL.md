---
name: honest-curation
description: Discover, verify, and prepare affiliate/deals product candidates for human approval without inventing facts. Use when asked to find products, check prices/ratings/availability, build an approval list, draft product copy, or audit a live catalog for dead links and stale prices.
---

<!--
  EXAMPLE skill — copy into a folder named `honest-curation/` wherever your
  agent loads skills from (the frontmatter `name` must match the folder),
  or paste it as a prompt if your agent has no skill system.
  PT-BR: exemplo adaptável de skill de curadoria honesta.
-->

# Honest curation

Curate affiliate products honestly: every published fact is verified from a
source you read, a human approves before anything is published, and dead
products are removed from everywhere.

## When to use

- "Find products to post today" / discovery for a category.
- "Check these products" / verify price, rating, sold count, stock, links.
- "Prepare the approval list" / draft copy for approved items.
- "Audit the catalog" / find dead links, stale prices, out-of-stock items.

## Inputs you need

- Categories to curate and categories to avoid (from `AGENTS.md` or the user).
- The affiliate program(s) and how to recognize an eligible product/link.
- Planned channel(s) and the disclosure format.
- Any price ceiling or quality floor the human set. If none was set, ask —
  do not invent one silently; you may propose one for approval.

## Procedure

### 1. Discover

1. Search primary sources first (merchant listings, official affiliate
   feed/API). Aggregators and screenshots are leads, not facts.
2. For each candidate record: name, source URL, where found, date/time.
3. Deduplicate: same product = one candidate, multiple sources.
4. Shortlist with one-line reasons. Do not rank by numbers you have not
   verified yet.

### 2. Verify (gate — nothing skips this)

For each shortlisted candidate, read the source now and record, with
timestamp:

- [ ] Price exactly as shown (or "not shown" — then publish without price
      or drop the item; never estimate).
- [ ] Rating and sold count only if shown, exactly as shown.
- [ ] Availability: orderable/in stock at check time.
- [ ] Affiliate eligibility: in the program, and the link to publish is the
      human's affiliate link.
- [ ] Link health: final link opens the intended product, not an error,
      homepage, or search page.

A candidate failing any check is dropped or held with the reason logged.
Facts expire: re-verify before publishing if time has passed or anything
changed.

### 3. Prepare approval list

Send the human one compact list. Per item: name, verified facts with
timestamps, source link, planned channel(s), risk flags (high price, thin
stock, expiring offer, weak rating). Wait for approval. Never approve your
own list, and never treat silence as approval unless the human pre-set that
rule with limits.

### 4. Draft copy (approved items only)

- Use only verified facts. No invented superlatives tied to numbers you do
  not have ("best-selling", "4.9 stars") unless verified and current.
- Include the affiliate disclosure in the human's format.
- Mark AI-generated content where the platform offers the option.
- Keep copy short and specific; say what it is, who it helps, and the
  verified facts that support it.

### 5. Publish and confirm

- Prefer official APIs; browser second; ready-to-post pack for the human as
  fallback; skip the window rather than burst-posting later.
- After publishing, open/confirm the live URL and log: item, channel, time,
  live URL, disclosure present, AI marking present where applicable.

### 6. Audit and remove

- On a schedule the human set, re-check live items (price, stock, link,
  eligibility).
- Dead product = remove/unpublish from everywhere (site, catalog, channels)
  and log the removal with the reason. Price changed = update everywhere or
  unpublish until re-verified and re-approved if the change is material.

## Fallbacks

| Failure | Fallback |
| --- | --- |
| No API/feed access | Read the merchant page directly |
| Page unreadable | Human-supplied link/screenshot, facts marked with source + time |
| Cannot verify a fact | Omit the fact, or skip the item — never guess |
| Publish path blocked | Ready-to-post pack for the human; else skip the window |
| Session/login expired | One clear alert with the single exact step for the human; use another channel meanwhile |

Log every fallback used. Repeated fallbacks = propose a permanent fix.

## Never

- Never invent or round-trip a price, rating, or sold count.
- Never publish before human approval, or after facts have gone stale.
- Never hide the affiliate relationship or skip AI-content marking where
  the platform provides it.
- Never leave a known dead product live on any surface.
- Never put credentials in prompts, files, or logs.
