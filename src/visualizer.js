// Renders a row of boxes (one per value) and applies algorithm steps to them.
// This is the only module that knows about the DOM and Bootstrap classes.

// Visual states mapped to Bootstrap background classes.
const STATE_CLASS = {
  default: "bg-warning", // not yet visited / outside the window
  range: "bg-primary", // inside the current search window
  compare: "bg-danger", // being examined right now
  found: "bg-success", // matched the target
};

export class Visualizer {
  /** @param {HTMLElement} container element the boxes are rendered into */
  constructor(container) {
    this.container = container;
    this.boxes = [];
    this.values = [];
  }

  /** Render one box per value, fading them in left to right. */
  render(values, { staggerMs = 1000 / 30 } = {}) {
    this.clear();
    this.values = values.slice();
    this.boxes = values.map((value, i) => {
      const box = document.createElement("div");
      box.className = `single_search_box ${STATE_CLASS.default}`;
      box.style.animationDelay = `${i * staggerMs}ms`;

      const label = document.createElement("h5");
      label.className = "single_search_box_text";
      label.textContent = value;
      box.appendChild(label);

      this.container.appendChild(box);
      return box;
    });
  }

  /** Remove every box. */
  clear() {
    this.container.replaceChildren();
    this.boxes = [];
    this.values = [];
  }

  /** Reset every box back to the default state (keeps them on screen). */
  resetStates() {
    for (const box of this.boxes) this.#setState(box, "default");
  }

  /** Apply a single algorithm step to the rendered boxes. */
  apply(step) {
    switch (step.type) {
      case "range":
        this.boxes.forEach((box, i) =>
          this.#setState(box, i >= step.lo && i <= step.hi ? "range" : "default")
        );
        break;
      case "compare":
        this.#setState(this.boxes[step.index], "compare");
        break;
      case "found":
        this.#setState(this.boxes[step.index], "found");
        break;
      case "notfound":
        // Nothing to highlight; the app surfaces this via the status line.
        break;
    }
  }

  #setState(box, state) {
    if (!box) return;
    box.className = `single_search_box ${STATE_CLASS[state] ?? STATE_CLASS.default}`;
  }
}
