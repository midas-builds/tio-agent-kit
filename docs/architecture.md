# Architecture notes

These notes describe the generic shape of the pipeline these utilities came
from. No product rules, accounts, or operational details live here, only the
engineering patterns.

## Pipeline shape

```
discover -> verify -> approve -> publish -> measure
              ^                        |
              +---- recheck loop ------+
```

1. **Discover** collects candidates from external sources.
2. **Verify** re-checks every candidate against the source of truth right
   before use: still available, still accurate, still eligible. Stale data
   is the default enemy.
3. **Approve** is a human gate with a deadline. Silence after the deadline
   approves only items that passed verification and sit below a risk
   threshold; anything above it always needs an explicit yes.
4. **Publish** runs inside fixed daily windows with a hard cap
   (`schedule`), claims each item once (`dedup`), and retries flaky
   platform calls with backoff (`retry`).
5. **Measure** counts outcomes per item and per origin, so experiments are
   judged on real conversions, not vanity metrics.
6. **Recheck** walks everything already published on a schedule. Confirmed
   dead items are removed from every surface (`links`); temporary failures
   are retried later and never cause deletion.

## Fallback ladder

Every step degrades instead of blocking:

| Step | Primary | Fallback |
| --- | --- | --- |
| Copy generation | Language model | Deterministic template from verified fields (`copy`) |
| Media generation | Generative pipeline | Animate the real product photo |
| Platform publishing | Official API | Browser automation, then a ready-to-post package for a human |
| Verification | Live check | Keep last verified state, recheck next cycle |

The rule is simple: a single failure may reduce quality for one cycle, but
it must never stop the pipeline or publish something unverified.

## Why Rust for the core

The scheduling, verification, and publishing core is a long-running daemon.
Rust gives it deterministic behavior, cheap concurrency, and a single static
binary that runs happily on modest hardware. The utilities in this
repository are the parts of that core with no I/O, which is exactly why they
are easy to test and safe to share.
