//! Deterministic short-copy formatting.
//!
//! When a language model is unavailable or too slow, a pipeline still has to
//! publish on schedule. A template fallback built only from verified fields
//! (name, rating, sold count) keeps output honest: fields that are missing
//! or below the quality bar are omitted, never invented.

/// Verified product facts used to build fallback copy.
#[derive(Debug, Clone)]
pub struct ProductFacts<'a> {
    pub name: &'a str,
    /// Average rating, e.g. 4.9. Shown only when at least `min_rating`.
    pub rating: Option<f32>,
    /// Units sold. Shown only when at least `min_sold`.
    pub sold: Option<u64>,
    pub min_rating: f32,
    pub min_sold: u64,
}

impl<'a> ProductFacts<'a> {
    pub fn new(name: &'a str) -> Self {
        Self {
            name,
            rating: None,
            sold: None,
            min_rating: 4.8,
            min_sold: 100,
        }
    }
}

/// Format a count with thousands separators, e.g. `5405` -> `"5,405"`.
pub fn format_count(n: u64) -> String {
    let digits = n.to_string();
    let mut out = String::new();
    for (i, ch) in digits.chars().enumerate() {
        if i > 0 && (digits.len() - i) % 3 == 0 {
            out.push(',');
        }
        out.push(ch);
    }
    out
}

/// Proof line such as `⭐ 4.9 | 1,301 sold`, or `None` when no field passes.
pub fn proof_line(facts: &ProductFacts) -> Option<String> {
    let mut parts = Vec::new();
    if let Some(rating) = facts.rating {
        if rating >= facts.min_rating {
            parts.push(format!("⭐ {rating:.1}"));
        }
    }
    if let Some(sold) = facts.sold {
        if sold >= facts.min_sold {
            parts.push(format!("{} sold", format_count(sold)));
        }
    }
    if parts.is_empty() {
        None
    } else {
        Some(parts.join(" | "))
    }
}

/// Full fallback caption: name, optional proof, call to action, disclosure.
pub fn fallback_caption(facts: &ProductFacts, cta: &str, disclosure: &str) -> String {
    let mut lines = vec![facts.name.trim().to_string()];
    if let Some(proof) = proof_line(facts) {
        lines.push(proof);
    }
    lines.push(cta.to_string());
    lines.push(disclosure.to_string());
    lines.join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn proof_shows_only_verified_fields() {
        let mut f = ProductFacts::new("Widget");
        f.rating = Some(4.9);
        f.sold = Some(1301);
        assert_eq!(proof_line(&f).as_deref(), Some("⭐ 4.9 | 1,301 sold"));
    }

    #[test]
    fn weak_fields_are_omitted_not_invented() {
        let mut f = ProductFacts::new("Widget");
        f.rating = Some(4.6);
        f.sold = Some(40);
        assert_eq!(proof_line(&f), None);
        let caption = fallback_caption(&f, "Link in bio", "#affiliate");
        assert_eq!(caption, "Widget\nLink in bio\n#affiliate");
    }

    #[test]
    fn count_formatting() {
        assert_eq!(format_count(0), "0");
        assert_eq!(format_count(999), "999");
        assert_eq!(format_count(5405), "5,405");
        assert_eq!(format_count(1_234_567), "1,234,567");
    }
}
