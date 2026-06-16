/**
 * Search algorithms as pure step generators.
 *
 * Each algorithm is a generator `function*(values, target)` that *yields steps*
 * describing what the visualizer should do, rather than touching the DOM itself.
 * This keeps the algorithms pure (and unit-testable in Node) and lets a single
 * animator render any of them. Adding a new search is one entry in `Algorithms`.
 *
 * Step kinds (see STEP):
 *   { kind: COMPARE,   index }       inspect a single element
 *   { kind: RANGE,     lo, hi }      the active search window is [lo, hi]
 *   { kind: ELIMINATE, index }       element ruled out
 *   { kind: FOUND,     index }       target located (terminal)
 *   { kind: NOTFOUND }               target absent (terminal)
 */

const STEP = Object.freeze({
  COMPARE: "compare",
  RANGE: "range",
  ELIMINATE: "eliminate",
  FOUND: "found",
  NOTFOUND: "notfound",
});

/**
 * Linear search — scan left to right. Works on any array, sorted or not.
 */
function* linearSearch(values, target) {
  for (let i = 0; i < values.length; i++) {
    yield { kind: STEP.COMPARE, index: i };
    if (values[i] === target) {
      yield { kind: STEP.FOUND, index: i };
      return;
    }
    yield { kind: STEP.ELIMINATE, index: i };
  }
  yield { kind: STEP.NOTFOUND };
}

/**
 * Binary search over the inclusive index window [lo, hi]. Assumes ascending order.
 * Factored out so exponential search can reuse it on a sub-range.
 */
function* binaryRange(values, target, lo, hi) {
  while (lo <= hi) {
    yield { kind: STEP.RANGE, lo, hi };
    const mid = Math.floor((lo + hi) / 2);
    yield { kind: STEP.COMPARE, index: mid };
    if (values[mid] === target) {
      yield { kind: STEP.FOUND, index: mid };
      return;
    }
    if (target < values[mid]) hi = mid - 1;
    else lo = mid + 1;
  }
  yield { kind: STEP.NOTFOUND };
}

/**
 * Binary search across the whole array. Requires ascending order.
 */
function* binarySearch(values, target) {
  if (values.length === 0) {
    yield { kind: STEP.NOTFOUND };
    return;
  }
  yield* binaryRange(values, target, 0, values.length - 1);
}

/**
 * Exponential search — probe doubling bounds to find a window, then binary
 * search within it. Requires ascending order.
 */
function* exponentialSearch(values, target) {
  const n = values.length;
  if (n === 0) {
    yield { kind: STEP.NOTFOUND };
    return;
  }

  yield { kind: STEP.COMPARE, index: 0 };
  if (values[0] === target) {
    yield { kind: STEP.FOUND, index: 0 };
    return;
  }

  let bound = 1;
  while (bound < n && values[bound] <= target) {
    yield { kind: STEP.RANGE, lo: 0, hi: bound };
    yield { kind: STEP.COMPARE, index: bound };
    bound *= 2;
  }

  const lo = Math.floor(bound / 2);
  const hi = Math.min(bound, n - 1);
  yield* binaryRange(values, target, lo, hi);
}

/**
 * Registry of available algorithms. The UI builds one button per entry, so a new
 * search appears in the app simply by adding it here.
 *
 *   label          text shown on the button
 *   run            the step generator
 *   requiresSorted whether the input must be ascending (informational)
 */
const Algorithms = Object.freeze({
  linear: { label: "Linear Search", run: linearSearch, requiresSorted: false },
  binary: { label: "Binary Search", run: binarySearch, requiresSorted: true },
  exponential: {
    label: "Exponential Search",
    run: exponentialSearch,
    requiresSorted: true,
  },
});

const SearchViz = { STEP, Algorithms, linearSearch, binarySearch, exponentialSearch };

// Dual environment: CommonJS for the Node test runner, global for the browser.
if (typeof module !== "undefined" && module.exports) {
  module.exports = SearchViz;
} else if (typeof window !== "undefined") {
  window.SearchViz = Object.assign(window.SearchViz || {}, SearchViz);
}
