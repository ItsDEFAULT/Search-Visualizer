// Entry point: reads user input, builds the array, renders algorithm buttons
// from the registry, and runs the selected search through the visualizer.

import { ALGORITHMS } from "./algorithms.js";
import { init, renderArray, showMessage } from "./dom.js";
import { createPlayer } from "./visualizer.js";

const player = createPlayer();
let values = []; // the array currently rendered and searchable

function readInt(id) {
  const value = parseInt(document.getElementById(id).value, 10);
  return Number.isNaN(value) ? null : value;
}

function buildArray() {
  const start = readInt("start");
  const end = readInt("end");

  if (start === null || end === null) {
    showMessage("Enter valid starting and ending numbers.");
    return;
  }
  if (end < start) {
    showMessage("Ending number must be greater than or equal to the start.");
    return;
  }

  values = [];
  for (let v = start; v <= end; v++) values.push(v);
  renderArray(values);
  showMessage(`Generated ${values.length} element(s).`);
}

function runSearch(algorithm) {
  if (values.length === 0) {
    showMessage("Generate an array first.");
    return;
  }
  const target = readInt("searchElement");
  if (target === null) {
    showMessage("Enter a number to search for.");
    return;
  }
  player.play(algorithm.run(values, target), values);
}

// Build one button per registered algorithm — adding an algorithm to the
// registry makes a button appear here automatically.
function renderAlgorithmButtons() {
  const host = document.getElementById("algorithms");
  for (const algorithm of ALGORITHMS) {
    const button = document.createElement("button");
    button.className = "btn btn-primary";
    button.textContent = algorithm.label;
    button.addEventListener("click", () => runSearch(algorithm));
    host.appendChild(button);
  }
}

function main() {
  init();
  renderAlgorithmButtons();
  document.getElementById("generate").addEventListener("click", buildArray);
  document
    .getElementById("reset")
    .addEventListener("click", () => location.reload());
}

main();
