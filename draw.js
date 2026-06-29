// draw.js — array generation, shared UI helpers, and animation plumbing.
//
// The data model is a contiguous ascending integer range Start..End where each
// box's id and its displayed label both equal its value. The search algorithms
// (search.js) rely on that ordering.
//
// Colour conventions (Bootstrap):
//   bg-warning  neutral / unvisited
//   bg-primary  current search window (binary range)
//   bg-danger   probe (box currently being examined)
//   bg-success  match
const NEUTRAL = "bg-warning single_search_box";
const RANGE = "bg-primary single_search_box";
const PROBE = "bg-danger single_search_box";
const MATCH = "bg-success single_search_box";

// Step delay (ms) between animation frames. Small enough to feel responsive.
const ANIMATION_DELAY = 150;

// Upper bound on the number of boxes, so a huge range can't flood the DOM and
// freeze the browser.
const MAX_RANGE = 2000;

// ---------------------------------------------------------------------------
// Animation scheduling + cancellation.
//
// Every animation step goes through schedule() so cancelAnimation() can abort
// an in-flight run (Reset, or starting a new search). Without this, a slow
// search's pending setTimeouts would keep recolouring boxes after the user
// has moved on (overlapping/conflicting colours, stale "not found" alerts).
// ---------------------------------------------------------------------------
let pendingTimers = [];

function schedule(fn, delay) {
  const id = setTimeout(() => {
    const idx = pendingTimers.indexOf(id);
    if (idx !== -1) pendingTimers.splice(idx, 1);
    fn();
  }, delay);
  pendingTimers.push(id);
  return id;
}

function cancelAnimation() {
  for (const id of pendingTimers) clearTimeout(id);
  pendingTimers = [];
}

// ---------------------------------------------------------------------------
// User-facing messages. Rendered into an inline #message region so they're
// observable both to a human and to automated checks (no alert() spam, and a
// single region naturally means a single current message).
// ---------------------------------------------------------------------------
function getMessageEl() {
  let el = document.getElementById("message");
  if (!el) {
    el = document.createElement("div");
    el.id = "message";
    el.setAttribute("role", "alert");
    document.body.insertBefore(el, document.body.firstChild);
  }
  return el;
}

function showMessage(text, kind) {
  const el = getMessageEl();
  el.textContent = text;
  el.className = "app-message " + (kind || "");
}

function clearMessage() {
  const el = document.getElementById("message");
  if (el) el.textContent = "";
}

// ---------------------------------------------------------------------------
// Box helpers.
// ---------------------------------------------------------------------------
function getBoxes() {
  return Array.from(
    document.querySelectorAll("#searchMain .single_search_box")
  );
}

function boxValue(box) {
  return parseInt((box.textContent || "").trim(), 10);
}

function resetColors() {
  for (const box of getBoxes()) box.className = NEUTRAL;
}

function setNeutral(box) {
  if (box) box.className = NEUTRAL;
}
function setRange(box) {
  if (box) box.className = RANGE;
}
function setProbe(box) {
  if (box) box.className = PROBE;
}
function setMatch(box) {
  if (box) box.className = MATCH;
}

function getNum(number) {
  let temp = document.createElement("h5");
  temp.className = "single_search_box_text";
  temp.innerHTML = number;
  return temp;
}

function createBox(value) {
  let box = document.createElement("div");
  box.id = value;
  box.style.width = "50px";
  box.style.height = "50px";
  box.className = NEUTRAL;
  box.style.border = "2px solid blue";
  box.style.display = "inline-block";
  box.appendChild(getNum(value));
  return box;
}

// Accept only (optionally signed) integers; reject "", whitespace, "abc", etc.
function isValidInt(raw) {
  return typeof raw === "string" && /^\s*-?\d+\s*$/.test(raw);
}

// ---------------------------------------------------------------------------
// Generate the array (the "Enter" button). Regenerates from scratch every time
// — clears any previous boxes so a second run can't leave leftovers/duplicates.
// ---------------------------------------------------------------------------
function addElements() {
  clearMessage();
  cancelAnimation();

  const startRaw = document.getElementById("start").value;
  const endRaw = document.getElementById("end").value;

  if (!isValidInt(startRaw) || !isValidInt(endRaw)) {
    showMessage(
      "Please enter valid numbers for both the Starting and Ending fields.",
      "error"
    );
    return;
  }

  const start = parseInt(startRaw, 10);
  const end = parseInt(endRaw, 10);

  if (end < start) {
    showMessage(
      "The ending number must be greater than or equal to the starting number.",
      "error"
    );
    return;
  }

  const count = end - start + 1;
  if (count > MAX_RANGE) {
    showMessage(
      "That range is too large; please choose at most " +
        MAX_RANGE +
        " numbers.",
      "error"
    );
    return;
  }

  const main = document.getElementById("searchMain");
  main.innerHTML = ""; // clear the previous run

  // Stagger the appends so the boxes animate in left-to-right.
  for (let k = 0; k < count; k++) {
    const value = start + k;
    schedule(function () {
      main.appendChild(createBox(value));
    }, (1000 / 30) * (k + 1));
  }
}

// ---------------------------------------------------------------------------
// Reset: abort any running animation and return to a clean initial state.
// (Replaces the old location.reload(), which couldn't cancel pending steps.)
// ---------------------------------------------------------------------------
function refresh() {
  cancelAnimation();
  const main = document.getElementById("searchMain");
  if (main) main.innerHTML = "";
  clearMessage();
  for (const id of ["start", "end", "searchElement"]) {
    const input = document.getElementById(id);
    if (input) input.value = "";
  }
}
