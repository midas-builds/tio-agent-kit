//! Daily publishing windows with a hard cap.
//!
//! Pipelines that publish to third-party platforms usually need two rules:
//! only publish inside agreed time windows, and never exceed a daily cap no
//! matter how much work is queued. A missed window is skipped, not replayed,
//! so a backlog never turns into a burst.
//!
//! Times are minutes since local midnight, which keeps the logic timezone
//! free: the caller converts its clock once and passes plain numbers in.

/// One allowed window, `[start, end)` in minutes since midnight.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Window {
    pub start: u16,
    pub end: u16,
}

impl Window {
    pub fn new(start_hour: u16, start_min: u16, end_hour: u16, end_min: u16) -> Self {
        Self {
            start: start_hour * 60 + start_min,
            end: end_hour * 60 + end_min,
        }
    }

    pub fn contains(&self, minute_of_day: u16) -> bool {
        minute_of_day >= self.start && minute_of_day < self.end
    }
}

/// Windows plus a per-day publication cap.
#[derive(Debug, Clone)]
pub struct DailySchedule {
    pub windows: Vec<Window>,
    pub daily_cap: u32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Decision {
    Publish,
    /// Outside every window; wait for the next one instead of bursting.
    OutsideWindow,
    /// Daily cap already reached.
    CapReached,
}

impl DailySchedule {
    /// Decide whether one more item may be published right now.
    pub fn decide(&self, minute_of_day: u16, published_today: u32) -> Decision {
        if published_today >= self.daily_cap {
            return Decision::CapReached;
        }
        if self.windows.iter().any(|w| w.contains(minute_of_day)) {
            Decision::Publish
        } else {
            Decision::OutsideWindow
        }
    }

    /// Start minute of the next window today, if any remains.
    pub fn next_window_start(&self, minute_of_day: u16) -> Option<u16> {
        self.windows
            .iter()
            .map(|w| w.start)
            .filter(|&start| start > minute_of_day)
            .min()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn schedule() -> DailySchedule {
        DailySchedule {
            windows: vec![
                Window::new(11, 0, 11, 30),
                Window::new(15, 0, 15, 30),
                Window::new(18, 30, 19, 0),
            ],
            daily_cap: 3,
        }
    }

    #[test]
    fn publishes_inside_window() {
        assert_eq!(schedule().decide(11 * 60 + 5, 0), Decision::Publish);
        assert_eq!(schedule().decide(18 * 60 + 45, 2), Decision::Publish);
    }

    #[test]
    fn outside_window_waits() {
        assert_eq!(schedule().decide(12 * 60, 0), Decision::OutsideWindow);
        assert_eq!(schedule().decide(11 * 60 + 30, 0), Decision::OutsideWindow);
    }

    #[test]
    fn cap_wins_over_window() {
        assert_eq!(schedule().decide(11 * 60 + 5, 3), Decision::CapReached);
    }

    #[test]
    fn next_window_lookup() {
        let s = schedule();
        assert_eq!(s.next_window_start(10 * 60), Some(11 * 60));
        assert_eq!(s.next_window_start(16 * 60), Some(18 * 60 + 30));
        assert_eq!(s.next_window_start(20 * 60), None);
    }
}
