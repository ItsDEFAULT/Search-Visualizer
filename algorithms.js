/*
 * Pure search algorithms, decoupled from the DOM.
 *
 * Each algorithm is a generator with the signature (arr, target) that yields
 * "steps" describing what it is doing. The visualizer turns those steps into
 * animated box colours; a test harness consumes the same steps to assert
 * correctness. Neither the algorithm nor the test knows anything about the DOM.
 *
 * Step shapes:
 *   { type: 'window', lo, hi }   the active search window is [lo, hi]
 *   { type: 'probe',  index }    this element is being compared to the target
 *   { type: 'reject', index }    this element has been eliminated
 *   { type: 'found',  index }    the target was located at `index`
 *   { type: 'notfound' }         the target is not present
 *
 * To add an algorithm: write a generator below with the same signature and add
 * one entry to ALGORITHMS. The UI builds its buttons from that registry, so no
 * HTML or wiring changes are needed.
 */

function* linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    yield { type: "probe", index: i };
    if (arr[i] === target) {
      yield { type: "found", index: i };
      return;
    }
    yield { type: "reject", index: i };
  }
  yield { type: "notfound" };
}

function* binarySearch(arr, target, lo = 0, hi = arr.length - 1) {
  while (lo <= hi) {
    yield { type: "window", lo, hi };
    const mid = Math.floor((lo + hi) / 2);
    yield { type: "probe", index: mid };
    if (arr[mid] === target) {
      yield { type: "found", index: mid };
      return;
    }
    yield { type: "reject", index: mid };
    if (target < arr[mid]) hi = mid - 1;
    else lo = mid + 1;
  }
  yield { type: "notfound" };
}

function* exponentialSearch(arr, target) {
  if (arr.length === 0) {
    yield { type: "notfound" };
    return;
  }
  yield { type: "probe", index: 0 };
  if (arr[0] === target) {
    yield { type: "found", index: 0 };
    return;
  }
  yield { type: "reject", index: 0 };

  // Double the bound until it overshoots the target, then binary search the
  // window [bound/2, bound] that must contain it (if present).
  let bound = 1;
  while (bound < arr.length && arr[bound] < target) {
    yield { type: "probe", index: bound };
    yield { type: "reject", index: bound };
    bound *= 2;
  }
  const lo = Math.floor(bound / 2);
  const hi = Math.min(bound, arr.length - 1);
  yield* binarySearch(arr, target, lo, hi);
}

// The registry: the single source of truth for which algorithms exist.
// `requiresSorted` is advisory metadata the UI can surface; every algorithm
// here happens to work on the sorted integer ranges the visualizer builds.
const ALGORITHMS = {
  linear: { label: "Linear Search", run: linearSearch, requiresSorted: false },
  binary: { label: "Binary Search", run: binarySearch, requiresSorted: true },
  exponential: {
    label: "Exponential Search",
    run: exponentialSearch,
    requiresSorted: true,
  },
};

// Expose for Node-based tests; the browser just uses the globals.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { linearSearch, binarySearch, exponentialSearch, ALGORITHMS };
}
