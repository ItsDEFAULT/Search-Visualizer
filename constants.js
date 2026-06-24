// constants.js
//
// Single source of truth for the magic strings and timings that were
// previously scattered across draw.js and search.js. Touch colours, timing,
// or element ids here instead of hunting through the code.

/** Base CSS classes every number box always carries. */
export const BOX_BASE_CLASS = "single_search_box";

/**
 * Bootstrap background class per visual state. The visualizer swaps only this
 * class (on top of BOX_BASE_CLASS) as an algorithm progresses.
 */
export const STATE_CLASS = Object.freeze({
  IDLE: "bg-warning", // untouched / reset
  WINDOW: "bg-primary", // inside the current search window (binary/exponential)
  INSPECT: "bg-danger", // currently being compared
  FOUND: "bg-success", // matched the target
});

/** Per-step animation delay (ms) for each algorithm. */
export const STEP_DELAY_MS = Object.freeze({
  linear: 150,
  binary: 600,
  exponential: 600,
});

/** Box geometry (px). */
export const BOX_SIZE_PX = 50;

/** DOM element ids used by the app. */
export const ELEMENT_ID = Object.freeze({
  container: "searchMain",
  start: "start",
  end: "end",
  searchElement: "searchElement",
  message: "message",
});
