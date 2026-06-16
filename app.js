/**
 * App — wires the UI to the algorithms and the grid.
 *
 * The animator is generic: it pulls steps from any algorithm generator and
 * renders each one onto the grid on a timer. Algorithm buttons are generated
 * from the `Algorithms` registry, so the UI stays in sync with the registry
 * automatically.
 */
(function () {
  const { STEP, Algorithms, createGrid, BOX_STATE } = window.SearchViz;

  const MAX_BOXES = 300; // keep the DOM (and the animation) sane
  const MIN_DELAY = 50; // ms per step at max speed
  const MAX_DELAY = 1200; // ms per step at min speed

  const els = {
    start: document.getElementById("start"),
    end: document.getElementById("end"),
    target: document.getElementById("searchElement"),
    speed: document.getElementById("speed"),
    generate: document.getElementById("generate"),
    reset: document.getElementById("reset"),
    algoButtons: document.getElementById("algoButtons"),
    status: document.getElementById("status"),
    grid: document.getElementById("searchMain"),
  };

  const grid = createGrid(els.grid);
  let currentRun = null; // token identifying the in-flight animation

  function setStatus(message, kind = "info") {
    const styles = {
      info: "alert-secondary",
      success: "alert-success",
      danger: "alert-danger",
      warning: "alert-warning",
    };
    els.status.className = `alert ${styles[kind] || styles.info} mb-0 py-1`;
    els.status.textContent = message;
  }

  function stepDelay() {
    // Slider 0..100 → slow..fast. Inverted so higher = quicker.
    const pct = Number(els.speed.value) / 100;
    return Math.round(MAX_DELAY - pct * (MAX_DELAY - MIN_DELAY));
  }

  function stopAnimation() {
    currentRun = null; // outstanding timeouts see a changed token and bail
  }

  /** Apply a single step to the grid and return true if it was terminal. */
  function applyStep(step) {
    switch (step.kind) {
      case STEP.COMPARE:
        grid.setState(step.index, BOX_STATE.COMPARE);
        return false;
      case STEP.RANGE:
        grid.setWindow(step.lo, step.hi);
        return false;
      case STEP.ELIMINATE:
        grid.setState(step.index, BOX_STATE.ELIMINATED);
        return false;
      case STEP.FOUND:
        grid.setState(step.index, BOX_STATE.FOUND);
        setStatus(`Found ${grid.values[step.index]} at position ${step.index}.`, "success");
        return true;
      case STEP.NOTFOUND:
        setStatus("Element not found.", "danger");
        return true;
      default:
        return false;
    }
  }

  function play(steps) {
    const run = {};
    currentRun = run;

    function next() {
      if (currentRun !== run) return; // superseded by a newer run or a reset
      const { value: step, done } = steps.next();
      if (done) return;
      const terminal = applyStep(step);
      if (terminal) return;
      setTimeout(next, stepDelay());
    }
    next();
  }

  function readInputs() {
    const start = parseInt(els.start.value, 10);
    const end = parseInt(els.end.value, 10);
    if (Number.isNaN(start) || Number.isNaN(end)) {
      return { error: "Enter a starting and ending number." };
    }
    if (end < start) {
      return { error: "Ending number must be ≥ starting number." };
    }
    if (end - start + 1 > MAX_BOXES) {
      return { error: `Range too large — keep it to ${MAX_BOXES} elements.` };
    }
    return { start, end };
  }

  function generate() {
    stopAnimation();
    const { start, end, error } = readInputs();
    if (error) return setStatus(error, "warning");

    const values = [];
    for (let n = start; n <= end; n++) values.push(n);
    grid.render(values);
    setStatus(`Generated ${values.length} elements (${start}–${end}). Pick a search.`, "info");
  }

  function runAlgorithm(key) {
    if (grid.size === 0) return setStatus("Generate a range first.", "warning");

    const target = parseInt(els.target.value, 10);
    if (Number.isNaN(target)) return setStatus("Enter an element to search for.", "warning");

    stopAnimation();
    grid.reset();

    const algo = Algorithms[key];
    setStatus(`Running ${algo.label} for ${target}…`, "info");
    play(algo.run(grid.values, target));
  }

  function resetAll() {
    stopAnimation();
    grid.reset();
    setStatus("Reset. Generate a range to begin.", "info");
  }

  function buildAlgorithmButtons() {
    for (const [key, algo] of Object.entries(Algorithms)) {
      const btn = document.createElement("button");
      btn.className = "btn btn-primary btn-sm me-2";
      btn.textContent = algo.label;
      btn.addEventListener("click", () => runAlgorithm(key));
      els.algoButtons.appendChild(btn);
    }
  }

  els.generate.addEventListener("click", generate);
  els.reset.addEventListener("click", resetAll);
  buildAlgorithmButtons();
  setStatus("Enter a range and click Generate to begin.", "info");
})();
