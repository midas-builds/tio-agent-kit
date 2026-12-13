//! Deduplication guard: the same item is never published twice.
//!
//! Keys are normalized (trimmed, lowercased, whitespace collapsed) so that
//! "  Blue   Widget " and "blue widget" collide, which is exactly the kind
//! of near-duplicate that slips through naive string equality. The guard
//! keeps insertion order so callers can persist or inspect what was seen.

use std::collections::HashSet;

/// Normalize a dedup key: trim, lowercase, collapse inner whitespace.
pub fn normalize_key(raw: &str) -> String {
    raw.split_whitespace()
        .map(|part| part.to_lowercase())
        .collect::<Vec<_>>()
        .join(" ")
}

/// Remembers which normalized keys have already been processed.
#[derive(Debug, Default)]
pub struct DedupGuard {
    seen: HashSet<String>,
    order: Vec<String>,
}

impl DedupGuard {
    pub fn new() -> Self {
        Self::default()
    }

    /// Returns `true` the first time a key is presented, `false` after.
    ///
    /// Typical use: `if guard.claim(&item.id) { publish(item) }`.
    pub fn claim(&mut self, raw_key: &str) -> bool {
        let key = normalize_key(raw_key);
        if key.is_empty() || self.seen.contains(&key) {
            return false;
        }
        self.seen.insert(key.clone());
        self.order.push(key);
        true
    }

    /// Whether the key was already claimed, without claiming it.
    pub fn contains(&self, raw_key: &str) -> bool {
        self.seen.contains(&normalize_key(raw_key))
    }

    pub fn len(&self) -> usize {
        self.order.len()
    }

    pub fn is_empty(&self) -> bool {
        self.order.is_empty()
    }

    /// Claimed keys in insertion order, for persistence or reporting.
    pub fn claimed(&self) -> &[String] {
        &self.order
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn first_claim_wins() {
        let mut g = DedupGuard::new();
        assert!(g.claim("item-1"));
        assert!(!g.claim("item-1"));
        assert!(g.claim("item-2"));
        assert_eq!(g.len(), 2);
    }

    #[test]
    fn normalization_catches_near_duplicates() {
        let mut g = DedupGuard::new();
        assert!(g.claim("  Blue   Widget "));
        assert!(!g.claim("blue widget"));
        assert!(g.contains("BLUE WIDGET"));
    }

    #[test]
    fn empty_keys_never_claim() {
        let mut g = DedupGuard::new();
        assert!(!g.claim(""));
        assert!(!g.claim("   "));
        assert!(g.is_empty());
    }
}
