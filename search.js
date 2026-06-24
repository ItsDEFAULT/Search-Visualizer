// search.js
//
// Orchestration layer: reads the form, validates it, renders the boxes, runs a
// (pure) search algorithm to get a list of steps, and animates those steps by
// recolouring boxes. This is the only file that ties the DOM, the algorithms,
// and the timers together.

import { ALGORITHMS, StepKind } from "./algorithms.js";
import { STATE_CLASS, STEP_DELAY_MS, ELEMENT_ID } from "./constants.js";
import { renderBoxes, clearHighlights, setState } from "./draw.js";

/** Mutable app state — the currently rendered values and their box elements. */
const state = {
  values: [],
  boxes: [],
  running: false,
};

const $ = (id) => document.getElementById(id);

/** Show a status/error message instead of a blocking alert(). */
function showMessage(text, isError = false) {
  const el = $(ELEMENT_ID.message);
  if (!el) return;
  el.textContent = text;
  el.className = isError ? "text-danger" : "text-light";
}

/** Read and validate the start/end inputs. @returns {{start:number,end:number}|null} */
function readRange() {
  const start = parseInt($(ELEMENT_ID.start).value, 10);
  const end = parseInt($(ELEMENT_ID.end).value, 10);
  if (Number.isNaN(start) || Number.isNaN(end)) {
    showMessage("Please enter valid starting and ending numbers.", true);
    return null;
  }
  if (end < start) {
    showMessage("Ending number must be greater than or equal to the starting number.", true);
    return null;
  }
  if (end - start + 1 > 500) {
    showMessage("Range too large — keep it under 500 boxes.", true);
    return null;
  }
  return { start, end };
}

/** Build the boxes for the current range. */
function addElements() {
  const range = readRange();
  if (!range) return;
  state.values = [];
  for (let n = range.start; n <= range.end; n++) state.values.push(n);
  state.boxes = renderBoxes(state.values);
  showMessage(`Rendered ${state.values.length} elements.`);
}

/** Apply a single step to the boxes. */
function applyStep(step) {
  switch (step.kind) {
    case StepKind.COMPARE:
      setState(state.boxes[step.index], STATE_CLASS.INSPECT);
      break;
    case StepKind.RANGE:
      clearHighlights(state.boxes);
      for (let i = step.lo; i <= step.hi; i++) setState(state.boxes[i], STATE_CLASS.WINDOW);
      break;
    case StepKind.FOUND:
      setState(state.boxes[step.index], STATE_CLASS.FOUND);
      showMessage(`Found ${state.values[step.index]}.`);
      break;
    case StepKind.NOT_FOUND:
      showMessage("Search element not found.", true);
      break;
  }
}

/** Play a list of steps with a fixed delay between each. */
function playSteps(steps, delay) {
  state.running = true;
  steps.forEach((step, i) => {
    setTimeout(() => {
      applyStep(step);
      if (i === steps.length - 1) state.running = false;
    }, delay * (i + 1));
  });
}

/**
 * Run the named algorithm against the current boxes.
 * @param {"linear"|"binary"|"exponential"} name
 */
function runSearch(name) {
  if (state.running) return; // ignore clicks while an animation is in flight
  if (state.boxes.length === 0) {
    showMessage("Add elements first, then search.", true);
    return;
  }
  const target = parseInt($(ELEMENT_ID.searchElement).value, 10);
  if (Number.isNaN(target)) {
    showMessage("Enter a number to search for.", true);
    return;
  }
  clearHighlights(state.boxes);
  const steps = ALGORITHMS[name](state.values, target);
  playSteps(steps, STEP_DELAY_MS[name]);
}

/** Wire up all the buttons once the DOM is ready. */
function init() {
  $("enterBtn").addEventListener("click", addElements);
  $("resetBtn").addEventListener("click", () => location.reload());
  for (const btn of document.querySelectorAll("[data-algo]")) {
    btn.addEventListener("click", () => runSearch(btn.dataset.algo));
  }
}

document.addEventListener("DOMContentLoaded", init);
