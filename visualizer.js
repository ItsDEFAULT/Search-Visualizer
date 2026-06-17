/*
 * Visualizer: the view + animation layer.
 *
 * It builds the row of numbered boxes, generates one button per registered
 * algorithm, and animates the step stream produced by algorithms.js. It is the
 * only file that touches the DOM, so the algorithms stay pure and testable.
 */
(function () {
  "use strict";

  const container = document.getElementById("searchMain");
  const controls = document.getElementById("algorithmButtons");
  const statusEl = document.getElementById("status");
  const startInput = document.getElementById("start");
  const endInput = document.getElementById("end");
  const targetInput = document.getElementById("searchElement");

  // Bootstrap colour per logical state. Change a value here and every algorithm
  // re-colours consistently.
  const STATE_CLASS = {
    idle: "bg-warning",
    window: "bg-primary",
    probe: "bg-danger",
    reject: "bg-secondary",
    found: "bg-success",
  };
  const ALL_STATE_CLASSES = Object.values(STATE_CLASS);

  const STEP_DELAY = 600; // ms between animation steps
  const MAX_BOXES = 100; // keep ranges (and the animation) sane

  let values = []; // the numbers being searched, ascending
  let boxes = []; // box elements, index-aligned with `values`
  let timers = []; // pending setTimeout ids, so a new run can cancel the old

  function setStatus(message, kind = "info") {
    statusEl.textContent = message;
    statusEl.className = "status status-" + kind;
  }

  function cancelAnimation() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function setState(index, state) {
    const box = boxes[index];
    if (!box) return;
    box.classList.remove(...ALL_STATE_CLASSES);
    box.classList.add(STATE_CLASS[state]);
  }

  function resetStates() {
    boxes.forEach((_, i) => setState(i, "idle"));
  }

  function makeBox(value) {
    const box = document.createElement("div");
    box.className = "single_search_box " + STATE_CLASS.idle;
    const label = document.createElement("h5");
    label.className = "single_search_box_text";
    label.textContent = value;
    box.appendChild(label);
    return box;
  }

  // Read + validate the range inputs. Returns null and reports why on failure.
  function readRange() {
    const start = parseInt(startInput.value, 10);
    const end = parseInt(endInput.value, 10);
    if (Number.isNaN(start) || Number.isNaN(end)) {
      setStatus("Enter whole numbers for the starting and ending values.", "error");
      return null;
    }
    if (end < start) {
      setStatus("The ending number must be greater than or equal to the start.", "error");
      return null;
    }
    if (end - start + 1 > MAX_BOXES) {
      setStatus(`Range too large — keep it to ${MAX_BOXES} numbers or fewer.`, "error");
      return null;
    }
    return { start, end };
  }

  function buildBoxes() {
    const range = readRange();
    if (!range) return;

    cancelAnimation();
    values = [];
    boxes = [];
    container.innerHTML = "";

    for (let n = range.start; n <= range.end; n++) {
      values.push(n);
      const box = makeBox(n);
      boxes.push(box);
      container.appendChild(box);
    }
    setStatus(`Built ${values.length} boxes — pick a search.`, "info");
  }

  function reset() {
    cancelAnimation();
    values = [];
    boxes = [];
    container.innerHTML = "";
    startInput.value = "";
    endInput.value = "";
    targetInput.value = "";
    setStatus("Cleared. Enter a range to begin.", "info");
  }

  // Play a step stream, one step per STEP_DELAY tick. Cancellable by a new run.
  function animate(steps, algoLabel) {
    cancelAnimation();
    resetStates();

    const list = Array.from(steps);
    list.forEach((step, i) => {
      const id = setTimeout(() => {
        applyStep(step, algoLabel);
      }, i * STEP_DELAY);
      timers.push(id);
    });
  }

  function applyStep(step, algoLabel) {
    switch (step.type) {
      case "window":
        for (let i = 0; i < values.length; i++) {
          setState(i, i >= step.lo && i <= step.hi ? "window" : "reject");
        }
        break;
      case "probe":
        setState(step.index, "probe");
        break;
      case "reject":
        setState(step.index, "reject");
        break;
      case "found":
        setState(step.index, "found");
        setStatus(`${algoLabel}: found ${values[step.index]}.`, "success");
        break;
      case "notfound":
        setStatus(`${algoLabel}: ${targetInput.value} is not in the range.`, "error");
        break;
    }
  }

  function runAlgorithm(key) {
    if (boxes.length === 0) {
      setStatus("Build a range of boxes first.", "error");
      return;
    }
    const target = parseInt(targetInput.value, 10);
    if (Number.isNaN(target)) {
      setStatus("Enter a whole number to search for.", "error");
      return;
    }
    const algo = ALGORITHMS[key];
    setStatus(`${algo.label}: searching for ${target}…`, "info");
    animate(algo.run(values, target), algo.label);
  }

  // Build one button per registered algorithm — adding an algorithm to the
  // registry makes its button appear with no HTML changes.
  function buildControls() {
    Object.keys(ALGORITHMS).forEach((key) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-primary btn-sm";
      button.textContent = ALGORITHMS[key].label;
      button.addEventListener("click", () => runAlgorithm(key));
      controls.appendChild(button);
    });
  }

  document.getElementById("buildBtn").addEventListener("click", buildBoxes);
  document.getElementById("resetBtn").addEventListener("click", reset);
  buildControls();
  setStatus("Enter a starting and ending number, then build the boxes.", "info");
})();
