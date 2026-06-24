// draw.js
//
// Rendering layer: everything that touches the boxes in the DOM. It knows
// nothing about search algorithms — it only creates, clears, and recolours
// boxes. search.js drives it.

import { BOX_BASE_CLASS, STATE_CLASS, BOX_SIZE_PX, ELEMENT_ID } from "./constants.js";

/** @returns {HTMLElement} the container that holds all the boxes. */
export function getContainer() {
  return document.getElementById(ELEMENT_ID.container);
}

/**
 * Build a single number box.
 * @param {number} value the number shown inside the box
 * @returns {HTMLDivElement}
 */
function createBox(value) {
  const box = document.createElement("div");
  box.className = `${STATE_CLASS.IDLE} ${BOX_BASE_CLASS}`;
  box.style.width = `${BOX_SIZE_PX}px`;
  box.style.height = `${BOX_SIZE_PX}px`;
  box.style.display = "inline-block";
  box.style.border = "2px solid blue";

  const label = document.createElement("h5");
  label.className = "single_search_box_text";
  label.textContent = String(value);
  box.appendChild(label);

  return box;
}

/**
 * Render `values` as boxes, replacing whatever was there before. Boxes fade in
 * one after another (the CSS handles the fade; we stagger the insert).
 * @param {number[]} values
 * @returns {HTMLElement[]} the rendered boxes, in order
 */
export function renderBoxes(values) {
  const container = getContainer();
  container.replaceChildren();

  const boxes = values.map(createBox);
  boxes.forEach((box, i) => {
    // Stagger appends so the boxes animate in left-to-right (~30 per second).
    setTimeout(() => container.appendChild(box), (1000 / 30) * (i + 1));
  });
  return boxes;
}

/** Reset every box to the idle colour. */
export function clearHighlights(boxes) {
  for (const box of boxes) setState(box, STATE_CLASS.IDLE);
}

/**
 * Set a box's visual state by swapping its single Bootstrap background class.
 * @param {HTMLElement} box
 * @param {string} stateClass one of STATE_CLASS
 */
export function setState(box, stateClass) {
  box.className = `${stateClass} ${BOX_BASE_CLASS}`;
}
