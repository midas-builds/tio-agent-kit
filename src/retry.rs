//! Exponential backoff with a cap and deterministic jitter.
//!
//! The policy is a pure function of the attempt number, which makes retry
//! behavior easy to test and to reason about in logs. Jitter is derived from
//! a caller-supplied seed instead of a random source, so tests are stable
//! while production callers can seed per job to spread retries out.

use std::time::Duration;

/// Retry policy: `base * factor^attempt`, capped at `max`, plus jitter.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Backoff {
    pub base: Duration,
    pub max: Duration,
    pub factor: u32,
    /// Maximum jitter added on top, as a percentage of the computed delay.
    pub jitter_percent: u32,
}

impl Default for Backoff {
    fn default() -> Self {
        Self {
            base: Duration::from_millis(500),
            max: Duration::from_secs(60),
            factor: 2,
            jitter_percent: 20,
        }
    }
}

impl Backoff {
    /// Delay before retry number `attempt` (0 = first retry).
    ///
    /// `seed` spreads identical jobs apart; pass a stable per-job value
    /// (for example a hash of the job id) so a fleet does not retry in sync.
    pub fn delay(&self, attempt: u32, seed: u64) -> Duration {
        let mut millis = self.base.as_millis() as u64;
        for _ in 0..attempt.min(32) {
            millis = millis.saturating_mul(self.factor.max(1) as u64);
            if millis >= self.max.as_millis() as u64 {
                millis = self.max.as_millis() as u64;
                break;
            }
        }
        millis = millis.min(self.max.as_millis() as u64);

        if self.jitter_percent > 0 && millis > 0 {
            // SplitMix64 finalizer: cheap, deterministic, well distributed.
            let mut z = seed.wrapping_add(0x9E37_79B9_7F4A_7C15);
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^= z >> 31;
            let span = millis * self.jitter_percent as u64 / 100;
            if span > 0 {
                millis += z % (span + 1);
            }
        }
        Duration::from_millis(millis)
    }

    /// Whether another attempt is allowed after `attempts_done` failures.
    pub fn should_retry(&self, attempts_done: u32, max_attempts: u32) -> bool {
        attempts_done < max_attempts
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn grows_exponentially_and_caps() {
        let b = Backoff {
            jitter_percent: 0,
            ..Backoff::default()
        };
        assert_eq!(b.delay(0, 1), Duration::from_millis(500));
        assert_eq!(b.delay(1, 1), Duration::from_millis(1000));
        assert_eq!(b.delay(2, 1), Duration::from_millis(2000));
        assert_eq!(b.delay(30, 1), Duration::from_secs(60));
    }

    #[test]
    fn jitter_is_bounded_and_seed_dependent() {
        let b = Backoff::default();
        let plain = Duration::from_millis(500);
        let ceiling = Duration::from_millis(600);
        let mut seen = std::collections::HashSet::new();
        for seed in 0..50u64 {
            let d = b.delay(0, seed);
            assert!(d >= plain && d <= ceiling, "delay {d:?} out of bounds");
            seen.insert(d);
        }
        assert!(seen.len() > 5, "jitter should spread across seeds");
        assert_eq!(b.delay(0, 42), b.delay(0, 42), "same seed, same delay");
    }

    #[test]
    fn retry_budget() {
        let b = Backoff::default();
        assert!(b.should_retry(0, 3));
        assert!(b.should_retry(2, 3));
        assert!(!b.should_retry(3, 3));
    }
}
