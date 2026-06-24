// Rendering + shared helpers for the search visualizer.
// Loaded before search.js, so the helpers below are available to both files.

const byId = (id) => document.getElementById(id);
const searchMain = byId("searchMain");

// Tunables shared with search.js.
const ANIMATION_DELAY = 1000; // ms between binary-search steps
const LINEAR_DELAY = 150; // ms between linear-search steps
const BOXES_PER_SECOND = 30; // draw speed when laying out the boxes

// Each box is addressed by its value, since its id is the value it holds.
function getRange() {
  return {
    start: parseInt(byId("start").value, 10),
    end: parseInt(byId("end").value, 10),
  };
}

function getTarget() {
  return parseInt(byId("searchElement").value, 10);
}

function createBox(value) {
  const box = document.createElement("div");
  box.id = value;
  box.className = "bg-warning single_search_box";

  const label = document.createElement("h5");
  label.className = "single_search_box_text";
  label.textContent = value;
  box.appendChild(label);
  return box;
}

// Lay out one box per value in [start, end], one per frame for a fade-in cascade.
function addElements() {
  const { start, end } = getRange();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    alert("Please enter a valid starting and ending number.");
    return;
  }
  if (end < start) {
    alert("Ending number should be larger than the starting number!");
    return;
  }

  searchMain.replaceChildren(); // clear any previous run
  let frame = 1;
  for (let value = start; value <= end; value++, frame++) {
    setTimeout(
      () => searchMain.appendChild(createBox(value)),
      (1000 / BOXES_PER_SECOND) * frame
    );
  }
}

function refresh() {
  location.reload();
}
