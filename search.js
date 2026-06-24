// Search algorithms, visualized. Relies on the helpers defined in draw.js
// (byId, searchMain, getRange, getTarget, ANIMATION_DELAY, LINEAR_DELAY).

// --- Box colouring -----------------------------------------------------------
// A box is addressed by its value, which is also its element id.
function paint(value, klass) {
  byId(value).className = `${klass} single_search_box`;
}
const markVisited = (value) => paint(value, "bg-danger");
const markFound = (value) => paint(value, "bg-success");

// Reset every box back to its default colour.
function resetBoxes() {
  for (const box of searchMain.children) {
    box.className = "bg-warning single_search_box";
  }
}

// Highlight the active [lo, hi] window (used while binary searching).
function highlightRange(lo, hi) {
  resetBoxes();
  for (let value = lo; value <= hi; value++) paint(value, "bg-primary");
}

// --- Algorithms --------------------------------------------------------------
function LinearSearch() {
  const { start, end } = getRange();
  const target = getTarget();
  resetBoxes();

  let value = start;
  function step() {
    if (value > end) {
      alert("Search Element not Found!");
      return;
    }
    markVisited(value);
    if (value === target) {
      markFound(value);
      return;
    }
    value++;
    setTimeout(step, LINEAR_DELAY);
  }
  step();
}

function BinarySearch(start = getRange().start, end = getRange().end) {
  const target = getTarget();
  resetBoxes();

  function step(lo, hi) {
    if (lo > hi) {
      alert("Search Element not found!");
      return;
    }
    highlightRange(lo, hi);

    const mid = Math.floor((lo + hi) / 2);
    setTimeout(() => {
      markVisited(mid);
      if (mid === target) markFound(mid);
      else if (target < mid) step(lo, mid - 1);
      else step(mid + 1, hi);
    }, ANIMATION_DELAY);
  }

  setTimeout(() => step(start, end), ANIMATION_DELAY);
}

function ExponentialSearch() {
  const target = getTarget();
  resetBoxes();

  const boxes = [...searchMain.children];
  if (boxes.length === 0) return;
  const valueAt = (i) => parseInt(boxes[i].id, 10);

  if (valueAt(0) === target) {
    markFound(target);
    return;
  }

  // Double the bound until it overshoots the target, then binary search the
  // window between the previous bound and the current one.
  let bound = 1;
  while (bound < boxes.length && valueAt(bound) <= target) bound *= 2;

  const lo = valueAt(Math.floor(bound / 2));
  const hi = valueAt(Math.min(bound, boxes.length - 1));
  BinarySearch(lo, hi);
}
