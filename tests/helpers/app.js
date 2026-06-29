// Test harness for the Search Visualizer.
//
// The app is a static site: `draw.js` and `search.js` declare global functions
// (addElements / refresh / LinearSearch / BinarySearch / ExponentialSearch) and
// drive the DOM via setTimeout-based animation. To exercise the *real* source
// under jsdom we:
//   1. build the DOM the scripts expect (the #start/#end/#searchElement inputs
//      and the #searchMain container), then
//   2. load the actual script files into the realm's global scope via indirect
//      eval, so their function declarations become callable globals and their
//      load-time `mainBox`/`body` bindings point at the freshly-built DOM.
//
// Reloading per test gives each test a clean DOM and fresh closures.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");

function readSource() {
  const draw = fs.readFileSync(path.join(ROOT, "draw.js"), "utf8");
  const search = fs.readFileSync(path.join(ROOT, "search.js"), "utf8");
  return draw + "\n;\n" + search;
}

// Build the minimal DOM the scripts query by id. We construct it directly (rather
// than parsing index.html) so the contract under test is "these ids behave",
// independent of incidental markup/layout.
function setupDom() {
  document.body.innerHTML = `
    <input id="start" type="text" value="" />
    <input id="end" type="text" value="" />
    <input id="searchElement" type="text" value="" />
    <div id="searchMain" class="container bg-secondary"></div>
  `;
}

// Indirect eval runs in the realm's global scope, so `function foo(){}` becomes
// a property of the global object and the source's top-level `let` bindings stay
// captured by those functions' closures.
const indirectEval = eval;

function loadApp() {
  indirectEval(readSource());
}

// Render an array by driving the real entry point, then flush the animation.
function generateArray(start, end) {
  document.getElementById("start").value = String(start);
  document.getElementById("end").value = String(end);
  global.addElements();
  jest.runAllTimers();
}

function getBoxes() {
  return Array.from(
    document.querySelectorAll("#searchMain .single_search_box")
  );
}

function getLabels() {
  return getBoxes().map((b) => (b.textContent || "").trim());
}

function boxLabelled(label) {
  return getBoxes().find((b) => (b.textContent || "").trim() === String(label));
}

const HIGHLIGHT_CLASSES = ["bg-success", "bg-danger", "bg-primary"];

function isMatchHighlighted(box) {
  return !!box && box.classList.contains("bg-success");
}

function anyHighlighted() {
  return getBoxes().some((b) =>
    HIGHLIGHT_CLASSES.some((c) => b.classList.contains(c))
  );
}

// "Clear message" per the spec may be an alert OR an inline element — collect both.
function shownMessages() {
  const fromAlert = (window.alert.mock ? window.alert.mock.calls : []).map((c) =>
    String(c[0] == null ? "" : c[0])
  );
  const region = document.querySelector(
    '#message, .message, [role="alert"], [data-testid="message"]'
  );
  const fromInline =
    region && region.textContent && region.textContent.trim()
      ? [region.textContent.trim()]
      : [];
  return [...fromAlert, ...fromInline].filter((m) => m.length > 0);
}

function messagesMatching(re) {
  return shownMessages().filter((m) => re.test(m));
}

module.exports = {
  ROOT,
  setupDom,
  loadApp,
  generateArray,
  getBoxes,
  getLabels,
  boxLabelled,
  isMatchHighlighted,
  anyHighlighted,
  shownMessages,
  messagesMatching,
  HIGHLIGHT_CLASSES,
};
