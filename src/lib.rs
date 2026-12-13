//! Small, dependency-free utilities for agentic automation pipelines.
//!
//! These modules were extracted and generalized from a production system that
//! runs scheduled content pipelines end to end. Each one solves a boring but
//! load-bearing problem: retrying flaky calls without hammering them, never
//! publishing the same item twice, respecting daily publishing windows,
//! classifying link-check results, and formatting short copy deterministically.
//!
//! Everything here is pure and synchronous so it can be unit-tested without a
//! network, a clock, or a runtime.

pub mod copy;
pub mod dedup;
pub mod links;
pub mod retry;
pub mod schedule;
