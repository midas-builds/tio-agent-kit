//! Classification of link-check results.
//!
//! A scheduled verifier walks every published link and decides what to do
//! with each one. The important distinction is between "gone for good"
//! (remove everywhere), "moved" (update the stored URL), and "temporarily
//! unreachable" (keep and recheck later, never delete on a network blip).

/// What a link check observed.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LinkStatus {
    Ok,
    /// 301/308: permanent move, stored URL should be updated.
    MovedPermanently,
    /// 302/303/307: temporary redirect, keep the stored URL.
    MovedTemporarily,
    /// 404/410: the target is gone.
    Gone,
    /// 5xx or rate limited: the target may recover.
    ServerError,
    /// DNS, TLS or timeout failure: no evidence about the target itself.
    Unreachable,
}

/// What the pipeline should do about it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LinkAction {
    Keep,
    UpdateStoredUrl,
    RemoveEverywhere,
    RecheckLater,
}

pub fn classify_http_status(status: u16) -> LinkStatus {
    match status {
        200..=299 => LinkStatus::Ok,
        301 | 308 => LinkStatus::MovedPermanently,
        302 | 303 | 307 => LinkStatus::MovedTemporarily,
        404 | 410 => LinkStatus::Gone,
        429 | 500..=599 => LinkStatus::ServerError,
        _ => LinkStatus::Unreachable,
    }
}

pub fn action_for(status: LinkStatus) -> LinkAction {
    match status {
        LinkStatus::Ok | LinkStatus::MovedTemporarily => LinkAction::Keep,
        LinkStatus::MovedPermanently => LinkAction::UpdateStoredUrl,
        LinkStatus::Gone => LinkAction::RemoveEverywhere,
        LinkStatus::ServerError | LinkStatus::Unreachable => LinkAction::RecheckLater,
    }
}

/// Minimal shape check before spending a request on a URL.
pub fn looks_like_http_url(url: &str) -> bool {
    let rest = match url.strip_prefix("https://").or_else(|| url.strip_prefix("http://")) {
        Some(rest) => rest,
        None => return false,
    };
    let host = rest.split(['/', '?', '#']).next().unwrap_or("");
    !host.is_empty() && host.contains('.') && !host.contains(char::is_whitespace)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gone_means_remove() {
        assert_eq!(action_for(classify_http_status(404)), LinkAction::RemoveEverywhere);
        assert_eq!(action_for(classify_http_status(410)), LinkAction::RemoveEverywhere);
    }

    #[test]
    fn blips_never_delete() {
        for status in [429, 500, 502, 503] {
            assert_eq!(action_for(classify_http_status(status)), LinkAction::RecheckLater);
        }
        assert_eq!(action_for(LinkStatus::Unreachable), LinkAction::RecheckLater);
    }

    #[test]
    fn redirects_split_by_permanence() {
        assert_eq!(action_for(classify_http_status(301)), LinkAction::UpdateStoredUrl);
        assert_eq!(action_for(classify_http_status(302)), LinkAction::Keep);
        assert_eq!(action_for(classify_http_status(200)), LinkAction::Keep);
    }

    #[test]
    fn url_shape_check() {
        assert!(looks_like_http_url("https://example.com/item/1"));
        assert!(looks_like_http_url("http://shop.example.com"));
        assert!(!looks_like_http_url("example.com/item"));
        assert!(!looks_like_http_url("https://localhost"));
        assert!(!looks_like_http_url("ftp://example.com"));
        assert!(!looks_like_http_url(""));
    }
}
