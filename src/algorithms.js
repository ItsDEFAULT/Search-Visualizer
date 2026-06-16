// Search algorithms as pure step-generators.
//
// Each algorithm is a generator that takes a sorted `values` array and a
// numeric `target`, and *yields* visualization steps instead of touching the
// DOM. This keeps the algorithms pure and testable, and lets the visualizer
// render them however it likes.
//
// Step shapes:
//   { kind: 'range',   lo, hi }  -- the active search window
//   { kind: 'visit',   index  }  -- the element currently being compared
//   { kind: 'found',   index  }  -- target located at `index`
//   { kind: 'notfound'        }  -- target is not present
//
// To add a new algorithm: write a generator with this signature and append an
// entry to ALGORITHMS at the bottom. The UI builds its buttons from that list,
// so no HTML or wiring changes are needed.

export function* linearSearch(values, target) {
  for (let i = 0; i < values.length; i++) {
    yield { kind: "visit", index: i };
    if (values[i] === target) {
      yield { kind: "found", index: i };
      return;
    }
  }
  yield { kind: "notfound" };
}

// Binary search over the inclusive window [lo, hi]. Defaults span the whole
// array, but `exponentialSearch` reuses it on a narrowed window.
export function* binarySearch(values, target, lo = 0, hi = values.length - 1) {
  while (lo <= hi) {
    yield { kind: "range", lo, hi };
    const mid = Math.floor((lo + hi) / 2);
    yield { kind: "visit", index: mid };

    if (values[mid] === target) {
      yield { kind: "found", index: mid };
      return;
    }
    if (target < values[mid]) hi = mid - 1;
    else lo = mid + 1;
  }
  yield { kind: "notfound" };
}

export function* exponentialSearch(values, target) {
  const n = values.length;
  if (n === 0) {
    yield { kind: "notfound" };
    return;
  }

  yield { kind: "visit", index: 0 };
  if (values[0] === target) {
    yield { kind: "found", index: 0 };
    return;
  }

  // Find a range [bound/2, bound] that may contain the target by doubling.
  let bound = 1;
  while (bound < n && values[bound] <= target) {
    yield { kind: "range", lo: Math.floor(bound / 2), hi: bound };
    yield { kind: "visit", index: bound };
    bound *= 2;
  }

  // Binary search within the located window.
  const lo = Math.floor(bound / 2);
  const hi = Math.min(bound, n - 1);
  yield* binarySearch(values, target, lo, hi);
}

// The single source of truth for which algorithms exist. The UI renders one
// button per entry, keyed by `id`.
export const ALGORITHMS = [
  { id: "linear", label: "Linear Search", run: linearSearch },
  { id: "binary", label: "Binary Search", run: binarySearch },
  { id: "exponential", label: "Exponential Search", run: exponentialSearch },
];
