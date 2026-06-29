// search.js — the three search visualizers: Linear, Binary, Exponential.
//
// All three operate on the contiguous sorted box array produced by draw.js
// (each box's label equals its value). Shared concerns — input validation,
// animation scheduling/cancellation, colouring and messages — live in draw.js
// and are reused here so the algorithms stay focused on their logic.

const NOT_FOUND_MSG = "Search element not found.";

// Validate preconditions common to every search and return the numeric target,
// or null (after showing a message) if the search can't run. Also cancels any
// in-flight animation and clears stale highlights so a new search starts clean.
function startSearch() {
  clearMessage();
  cancelAnimation();
  resetColors();

  const boxes = getBoxes();
  if (boxes.length === 0) {
    showMessage(
      "Please generate an array first: set the Starting/Ending numbers and click Enter.",
      "error"
    );
    return null;
  }

  const raw = document.getElementById("searchElement").value;
  if (!isValidInt(raw)) {
    showMessage("Please enter a valid numeric search element.", "error");
    return null;
  }

  return parseInt(raw, 10);
}

function reportFound(target) {
  showMessage("Found " + target + ".", "success");
}

function reportNotFound() {
  showMessage(NOT_FOUND_MSG, "error");
}

// ---------------------------------------------------------------------------
// Linear search: probe each box left-to-right until a match or the end.
// ---------------------------------------------------------------------------
function LinearSearch() {
  const target = startSearch();
  if (target === null) return;

  const boxes = getBoxes();
  let i = 0;

  function step() {
    const box = boxes[i];
    setProbe(box);

    if (boxValue(box) === target) {
      setMatch(box);
      reportFound(target);
      return;
    }

    i++;
    if (i >= boxes.length) {
      reportNotFound();
      return;
    }
    schedule(step, ANIMATION_DELAY);
  }

  schedule(step, ANIMATION_DELAY);
}

// ---------------------------------------------------------------------------
// Shared binary-search animation over boxes[lo..hi]. Used directly by
// BinarySearch and as the second phase of ExponentialSearch, so there is a
// single found / not-found path (and therefore a single message).
// ---------------------------------------------------------------------------
function animateBinary(lo, hi, target, boxes) {
  function step() {
    if (lo > hi) {
      reportNotFound();
      return;
    }

    // Highlight the current window, then probe its midpoint.
    resetColors();
    for (let k = lo; k <= hi; k++) setRange(boxes[k]);

    const mid = Math.floor((lo + hi) / 2);
    schedule(function () {
      const box = boxes[mid];
      setProbe(box);
      const value = boxValue(box);

      if (value === target) {
        setMatch(box);
        reportFound(target);
        return;
      }
      if (target < value) hi = mid - 1;
      else lo = mid + 1;
      schedule(step, ANIMATION_DELAY);
    }, ANIMATION_DELAY);
  }

  schedule(step, ANIMATION_DELAY);
}

// ---------------------------------------------------------------------------
// Binary search over the whole array.
// ---------------------------------------------------------------------------
function BinarySearch() {
  const target = startSearch();
  if (target === null) return;

  const boxes = getBoxes();
  animateBinary(0, boxes.length - 1, target, boxes);
}

// ---------------------------------------------------------------------------
// Exponential search: probe at doubling indices to bracket the target, then
// binary-search the bracketed window.
// ---------------------------------------------------------------------------
function ExponentialSearch() {
  const target = startSearch();
  if (target === null) return;

  const boxes = getBoxes();
  const n = boxes.length;

  // Check the first element up front (the classic exponential-search guard).
  setProbe(boxes[0]);
  if (boxValue(boxes[0]) === target) {
    setMatch(boxes[0]);
    reportFound(target);
    return;
  }

  function probe(i) {
    const idx = Math.min(i, n - 1);
    setProbe(boxes[idx]);

    // Stop once the probe reaches/exceeds the target, or the array's end.
    if (boxValue(boxes[idx]) >= target || i >= n - 1) {
      const lo = Math.floor(i / 2);
      const hi = Math.min(i, n - 1);
      schedule(function () {
        animateBinary(lo, hi, target, boxes);
      }, ANIMATION_DELAY);
      return;
    }
    schedule(function () {
      probe(i * 2);
    }, ANIMATION_DELAY);
  }

  schedule(function () {
    probe(1);
  }, ANIMATION_DELAY);
}
