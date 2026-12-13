//! Tiny end-to-end demo: schedule gate, dedup claim, fallback copy,
//! link classification, and a retry delay, wired together.

use tio_engine_oss::copy::{fallback_caption, ProductFacts};
use tio_engine_oss::dedup::DedupGuard;
use tio_engine_oss::links::{action_for, classify_http_status};
use tio_engine_oss::retry::Backoff;
use tio_engine_oss::schedule::{DailySchedule, Decision, Window};

fn main() {
    let schedule = DailySchedule {
        windows: vec![Window::new(11, 0, 11, 30), Window::new(18, 30, 19, 0)],
        daily_cap: 3,
    };
    let now = 11 * 60 + 5; // 11:05
    assert_eq!(schedule.decide(now, 0), Decision::Publish);

    let mut guard = DedupGuard::new();
    let mut facts = ProductFacts::new("Example Widget");
    facts.rating = Some(4.9);
    facts.sold = Some(5405);

    if guard.claim("example-widget") {
        println!("{}", fallback_caption(&facts, "Link in bio", "#affiliate"));
    }
    if !guard.claim("  EXAMPLE-WIDGET ") {
        println!("(duplicate suppressed)");
    }

    println!("link 404 -> {:?}", action_for(classify_http_status(404)));
    println!("link 503 -> {:?}", action_for(classify_http_status(503)));
    println!("retry #2 delay: {:?}", Backoff::default().delay(2, 42));
}
