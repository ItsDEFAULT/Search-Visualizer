/**
 * Grid — the view layer.
 *
 * Renders an array of values as a row of boxes and exposes a small, semantic API
 * for the animator to colour them. Boxes are addressed by *index* (data-index),
 * not by their value, so the visualizer works for any array — not just a
 * contiguous run of numbers.
 */

// Visual states, mapped to Bootstrap background utilities.
const BOX_STATE = Object.freeze({
  IDLE: "bg-warning",
  RANGE: "bg-primary",
  COMPARE: "bg-danger",
  FOUND: "bg-success",
  ELIMINATED: "bg-light",
});

const ALL_STATE_CLASSES = Object.values(BOX_STATE);

function createGrid(container) {
  /** @type {number[]} */
  let values = [];
  /** @type {HTMLElement[]} */
  let boxes = [];

  function makeBox(value, index) {
    const box = document.createElement("div");
    box.className = `single_search_box ${BOX_STATE.IDLE}`;
    box.dataset.index = String(index);

    const label = document.createElement("h5");
    label.className = "single_search_box_text";
    label.textContent = String(value);
    box.appendChild(label);
    return box;
  }

  return {
    get values() {
      return values.slice();
    },
    get size() {
      return values.length;
    },

    /** Render a fresh array of values, replacing anything already shown. */
    render(nextValues) {
      values = nextValues.slice();
      container.textContent = "";
      boxes = values.map((value, index) => {
        const box = makeBox(value, index);
        container.appendChild(box);
        return box;
      });
    },

    /** Set a single box to a state (a value from BOX_STATE). */
    setState(index, state) {
      const box = boxes[index];
      if (!box) return;
      box.classList.remove(...ALL_STATE_CLASSES);
      box.classList.add(state);
    },

    /**
     * Mark [lo, hi] as the active window: those boxes become RANGE, everything
     * outside is ELIMINATED. Used by the divide-and-conquer searches.
     */
    setWindow(lo, hi) {
      boxes.forEach((_, index) => {
        const inWindow = index >= lo && index <= hi;
        this.setState(index, inWindow ? BOX_STATE.RANGE : BOX_STATE.ELIMINATED);
      });
    },

    /** Return every box to IDLE. */
    reset() {
      boxes.forEach((_, index) => this.setState(index, BOX_STATE.IDLE));
    },
  };
}

if (typeof window !== "undefined") {
  window.SearchViz = Object.assign(window.SearchViz || {}, { createGrid, BOX_STATE });
}
