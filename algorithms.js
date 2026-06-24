// algorithms.js
//
// Pure search algorithms — NO DOM, NO timers. Each function takes a sorted,
// ascending array of numbers plus a target, and returns an ordered list of
// "steps" describing what the visualizer should highlight, in sequence.
//
// Keeping the logic free of the DOM is the whole point of this file: it makes
// the algorithms easy to read, easy to unit-test (see tests/algorithms.test.js),
// and reusable by any renderer. The animation layer in search.js just plays
// these steps back with a delay between each one.

/**
 * Step kinds emitted by the algorithms. The visualizer maps each kind to a
 * box colour; tests assert on them directly.
 * @readonly
 */
export const StepKind = Object.freeze({
  COMPARE: "compare", // inspecting a single element at `index`
  RANGE: "range", // the active search window spans [lo, hi]
  FOUND: "found", // target located at `index`
  NOT_FOUND: "notFound", // target is not present
});

const compare = (index) => ({ kind: StepKind.COMPARE, index });
const range = (lo, hi) => ({ kind: StepKind.RANGE, lo, hi });
const found = (index) => ({ kind: StepKind.FOUND, index });
const notFound = () => ({ kind: StepKind.NOT_FOUND });

/**
 * Linear search: walk left-to-right, inspecting each element until a match.
 * @param {number[]} values sorted ascending values
 * @param {number} target
 * @returns {object[]} ordered steps
 */
export function linearSearch(values, target) {
  const steps = [];
  for (let i = 0; i < values.length; i++) {
    steps.push(compare(i));
    if (values[i] === target) {
      steps.push(found(i));
      return steps;
    }
  }
  steps.push(notFound());
  return steps;
}

/**
 * Binary search over the (inclusive) index window [lo, hi]. Each iteration
 * highlights the active window, then the midpoint it inspects.
 * @param {number[]} values sorted ascending values
 * @param {number} target
 * @param {number} [lo] window start index
 * @param {number} [hi] window end index
 * @returns {object[]} ordered steps
 */
export function binarySearch(values, target, lo = 0, hi = values.length - 1) {
  const steps = [];
  while (lo <= hi) {
    steps.push(range(lo, hi));
    const mid = Math.floor((lo + hi) / 2);
    steps.push(compare(mid));
    if (values[mid] === target) {
      steps.push(found(mid));
      return steps;
    }
    if (target < values[mid]) hi = mid - 1;
    else lo = mid + 1;
  }
  steps.push(notFound());
  return steps;
}

/**
 * Exponential search: probe at exponentially growing indices to bound the
 * target, then binary-search the resulting window.
 * @param {number[]} values sorted ascending values
 * @param {number} target
 * @returns {object[]} ordered steps
 */
export function exponentialSearch(values, target) {
  const n = values.length;
  if (n === 0) return [notFound()];

  const steps = [compare(0)];
  if (values[0] === target) {
    steps.push(found(0));
    return steps;
  }

  // Double the bound until we pass the target (or run off the end).
  let bound = 1;
  while (bound < n && values[bound] <= target) {
    steps.push(compare(bound));
    bound *= 2;
  }

  const lo = Math.floor(bound / 2);
  const hi = Math.min(bound, n - 1);
  // Binary search the bounded window and append its steps.
  steps.push(...binarySearch(values, target, lo, hi));
  return steps;
}

/** Map an algorithm name to its implementation. */
export const ALGORITHMS = Object.freeze({
  linear: linearSearch,
  binary: binarySearch,
  exponential: exponentialSearch,
});
