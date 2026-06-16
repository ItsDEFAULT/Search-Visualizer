// Wires the UI to the visualizer, player, and algorithm registry.

import { Visualizer } from "./visualizer.js";
import { Player } from "./player.js";
import { ALGORITHMS } from "./algorithms.js";

const MAX_ELEMENTS = 300; // keep the DOM (and the animation) manageable

const els = {
  start: document.getElementById("start"),
  end: document.getElementById("end"),
  target: document.getElementById("searchElement"),
  container: document.getElementById("searchMain"),
  status: document.getElementById("status"),
  build: document.getElementById("build"),
  reset: document.getElementById("reset"),
  algorithms: document.getElementById("algorithms"),
};

const visualizer = new Visualizer(els.container);
const player = new Player(visualizer);

const STATUS_CLASS = {
  info: "text-light",
  ok: "text-success",
  warn: "text-warning",
};

function setStatus(message, kind = "info") {
  els.status.textContent = message;
  els.status.className = STATUS_CLASS[kind] ?? STATUS_CLASS.info;
}

/** Parse the start/end inputs into a sorted ascending range, or null if invalid. */
function readRange() {
  const start = parseInt(els.start.value, 10);
  const end = parseInt(els.end.value, 10);

  if (Number.isNaN(start) || Number.isNaN(end)) {
    setStatus("Enter both a starting and an ending number.", "warn");
    return null;
  }
  if (end < start) {
    setStatus("The ending number must be greater than or equal to the starting number.", "warn");
    return null;
  }
  if (end - start + 1 > MAX_ELEMENTS) {
    setStatus(`Range is too large — keep it to ${MAX_ELEMENTS} elements or fewer.`, "warn");
    return null;
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function build() {
  const range = readRange();
  if (!range) return;
  player.cancel();
  visualizer.render(range);
  setStatus(`Built ${range.length} element(s) from ${range[0]} to ${range[range.length - 1]}.`);
}

function runSearch(key) {
  const algo = ALGORITHMS[key];
  if (!visualizer.values.length) {
    setStatus("Build a range first.", "warn");
    return;
  }
  const target = parseInt(els.target.value, 10);
  if (Number.isNaN(target)) {
    setStatus("Enter a value to search for.", "warn");
    return;
  }

  visualizer.resetStates();
  setStatus(`Running ${algo.label} for ${target}…`);
  player.play(algo.fn(visualizer.values, target), {
    onFinish: (step) =>
      step.type === "found"
        ? setStatus(`Found ${target} at index ${step.index}.`, "ok")
        : setStatus(`${target} is not in the range.`, "warn"),
  });
}

// Build one button per registered algorithm, so adding an algorithm to the
// registry automatically gives it a button — no markup changes needed.
for (const [key, algo] of Object.entries(ALGORITHMS)) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-primary";
  button.textContent = algo.label;
  button.addEventListener("click", () => runSearch(key));
  els.algorithms.appendChild(button);
}

els.build.addEventListener("click", build);
els.reset.addEventListener("click", () => {
  player.cancel();
  visualizer.clear();
  setStatus("Cleared. Build a new range to begin.");
});

setStatus("Build a range to begin.");
