// Search algorithms expressed as pure step generators.
//
// Each algorithm is a generator that takes a *sorted ascending* array of
// `values` and a `target`, and yields visualization steps describing what it
// is doing — never touching the DOM. This keeps the algorithms testable in
// isolation (see tests/) and decoupled from how they are rendered or paced.
//
// Step shapes:
//   { type: "range",    lo, hi }  — the active search window is [lo, hi]
//   { type: "compare",  index }   — examining the element at `index`
//   { type: "found",    index }   — target located at `index` (terminal)
//   { type: "notfound" }          — target is not present (terminal)

/** Binary search over the inclusive window [lo, hi]. Shared by binary and
 *  exponential search so the window logic lives in exactly one place. */
function* binarySearchRange(values, target, lo, hi) {
  while (lo <= hi) {
    yield { type: "range", lo, hi };
    const mid = Math.floor((lo + hi) / 2);
    yield { type: "compare", index: mid };

    if (values[mid] === target) {
      yield { type: "found", index: mid };
      return;
    }
    if (target < values[mid]) hi = mid - 1;
    else lo = mid + 1;
  }
  yield { type: "notfound" };
}

export function* linearSearch(values, target) {
  for (let i = 0; i < values.length; i++) {
    yield { type: "compare", index: i };
    if (values[i] === target) {
      yield { type: "found", index: i };
      return;
    }
  }
  yield { type: "notfound" };
}

export function* binarySearch(values, target) {
  yield* binarySearchRange(values, target, 0, values.length - 1);
}

export function* exponentialSearch(values, target) {
  const n = values.length;
  if (n === 0) {
    yield { type: "notfound" };
    return;
  }

  yield { type: "compare", index: 0 };
  if (values[0] === target) {
    yield { type: "found", index: 0 };
    return;
  }

  // Double the bound until it overshoots the target, then binary-search the
  // last doubling window [bound / 2, min(bound, n - 1)].
  let bound = 1;
  while (bound < n && values[bound] < target) {
    yield { type: "compare", index: bound };
    bound *= 2;
  }
  yield* binarySearchRange(values, target, Math.floor(bound / 2), Math.min(bound, n - 1));
}

// Registry of available algorithms. The UI builds its buttons from this map,
// so adding a new search is: write a generator above, then add it here.
export const ALGORITHMS = {
  linear: { label: "Linear Search", fn: linearSearch },
  binary: { label: "Binary Search", fn: binarySearch },
  exponential: { label: "Exponential Search", fn: exponentialSearch },
};
