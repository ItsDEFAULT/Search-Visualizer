// All DOM rendering for the visualizer lives here. The rest of the app talks
// to the boxes through this module by *array index*, never by poking elements
// directly.

const STATE_CLASS = {
  default: "bg-warning",
  range: "bg-primary",
  visit: "bg-danger",
  found: "bg-success",
};

let container = null;
let boxes = [];

function classFor(state) {
  return `single_search_box ${STATE_CLASS[state] ?? STATE_CLASS.default}`;
}

export function init() {
  container = document.getElementById("searchMain");
}

// Render one box per value. Boxes are keyed by their index in `values`, so the
// visualizer can address them positionally regardless of the values shown.
export function renderArray(values) {
  container.replaceChildren();
  boxes = values.map((value, index) => {
    const box = document.createElement("div");
    box.className = classFor("default");
    box.dataset.index = String(index);
    // Stagger the fade-in for the cascade effect (CSS owns the animation).
    box.style.animationDelay = `${index * 0.03}s`;

    const label = document.createElement("h5");
    label.className = "single_search_box_text";
    label.textContent = String(value);

    box.appendChild(label);
    container.appendChild(box);
    return box;
  });
}

export function setState(index, state) {
  const box = boxes[index];
  if (box) box.className = classFor(state);
}

// Highlight the inclusive window [lo, hi]; everything else returns to default.
export function setRange(lo, hi) {
  boxes.forEach((box, i) => {
    box.className = classFor(i >= lo && i <= hi ? "range" : "default");
  });
}

export function resetStates() {
  boxes.forEach((_, i) => setState(i, "default"));
}

export function showMessage(text) {
  const status = document.getElementById("status");
  if (status) status.textContent = text;
}
