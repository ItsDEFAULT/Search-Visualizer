/**
 * Behavioural test suite for the "Enhancements" task on the Search Visualizer.
 *
 * These are TEST-FIRST specs: they pin down the *desired* hardened behaviour of
 * the existing static app (index.html + draw.js + search.js). The feature is not
 * implemented yet, so the suite is expected to be RED until the enhancements land.
 *
 * The app exposes plain global functions (addElements / LinearSearch /
 * BinarySearch / ExponentialSearch) wired to onclick handlers, and renders boxes
 * into #searchMain. We load the real source into a jsdom global scope and drive
 * those functions directly, observing the DOM and any user-facing messages.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DRAW_SRC = fs.readFileSync(path.join(ROOT, "draw.js"), "utf8");
const SEARCH_SRC = fs.readFileSync(path.join(ROOT, "search.js"), "utf8");

// The page markup the scripts depend on: the two range inputs, the search-element
// input, and the #searchMain container the boxes are rendered into.
const PAGE_MARKUP = `
  <nav>
    <form onsubmit="return false">
      <input id="start" type="text" value="" />
      <input id="end" type="text" value="" />
      <button id="enterBtn" onclick="addElements()">Enter</button>
      <button id="resetBtn" onclick="refresh()">Reset</button>
    </form>
    <form onsubmit="return false">
      <input id="searchElement" type="text" value="" />
      <button onclick="LinearSearch()">Linear Search</button>
      <button onclick="BinarySearch()">Binary Search</button>
      <button onclick="ExponentialSearch()">Exponential Search</button>
    </form>
  </nav>
  <div id="searchMain" class="container"></div>
`;

// Load the real source once into the jsdom global scope, then make sure the
// functions are reachable as window.* regardless of how the globals bind.
beforeAll(() => {
  document.body.innerHTML = PAGE_MARKUP;
  const footer =
    ";window.addElements=typeof addElements!=='undefined'?addElements:window.addElements;" +
    ";window.refresh=typeof refresh!=='undefined'?refresh:window.refresh;" +
    ";window.LinearSearch=typeof LinearSearch!=='undefined'?LinearSearch:window.LinearSearch;" +
    ";window.BinarySearch=typeof BinarySearch!=='undefined'?BinarySearch:window.BinarySearch;" +
    ";window.ExponentialSearch=typeof ExponentialSearch!=='undefined'?ExponentialSearch:window.ExponentialSearch;";
  // Indirect eval -> runs in global scope so function declarations become globals.
  window.eval(DRAW_SRC + "\n" + SEARCH_SRC + "\n" + footer);

  for (const name of [
    "addElements",
    "LinearSearch",
    "BinarySearch",
    "ExponentialSearch",
  ]) {
    if (typeof window[name] !== "function") {
      throw new Error(`expected global function ${name} to be defined by the app source`);
    }
  }
});

beforeEach(() => {
  jest.useFakeTimers();
  // Override alert (jsdom's is a noop that warns); this is one of the channels a
  // "visible message" can be delivered through, per the frozen spec.
  window.alert = jest.fn();
  // Reset inputs and clear the visualization WITHOUT replacing #searchMain, so
  // the module-scope reference inside draw.js stays valid.
  document.getElementById("start").value = "";
  document.getElementById("end").value = "";
  document.getElementById("searchElement").value = "";
  document.getElementById("searchMain").innerHTML = "";
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
});

// --- helpers ---------------------------------------------------------------

function setRange(start, end) {
  document.getElementById("start").value = String(start);
  document.getElementById("end").value = String(end);
}

function generate(start, end) {
  setRange(start, end);
  window.addElements();
  jest.runAllTimers(); // flush the per-box animation timers
}

function boxes() {
  return Array.from(
    document.getElementById("searchMain").querySelectorAll(".single_search_box")
  );
}

function labels() {
  return boxes().map((b) => (b.textContent || "").trim());
}

function classList(el) {
  return (el.className || "").split(/\s+/).filter(Boolean);
}

function greenBoxes() {
  return boxes().filter((b) => classList(b).includes("bg-success"));
}

function alertMessages() {
  return window.alert.mock.calls.map((c) => String(c[0] == null ? "" : c[0]));
}

function isVisible(el) {
  if (!el) return false;
  if (el.hidden) return false;
  const style = el.getAttribute("style") || "";
  if (/display\s*:\s*none/i.test(style)) return false;
  if (/visibility\s*:\s*hidden/i.test(style)) return false;
  if (el.classList && el.classList.contains("d-none")) return false;
  return true;
}

// On-page message elements an implementation might use instead of alert().
function pageMessages() {
  const sel =
    '[role="alert"], .alert, .error, .invalid-feedback, .text-danger, ' +
    '#error, #message, #status, [data-testid="error"], [data-error]';
  return Array.from(document.querySelectorAll(sel))
    .filter(isVisible)
    .map((el) => (el.textContent || "").trim())
    .filter((t) => t.length > 0);
}

// A user-facing message was shown via either channel (alert OR visible on-page text).
function messageShown() {
  return alertMessages().some((m) => m.trim().length > 0) || pageMessages().length > 0;
}

function mentionsNotFound() {
  const texts = alertMessages().concat(pageMessages());
  return texts.some((t) => /not\s*found/i.test(t));
}

// Calling a search with the given setup must not raise an uncaught error,
// including from any timers it schedules.
function runWithoutThrow(fn) {
  let threw = null;
  try {
    fn();
    jest.runAllTimers();
  } catch (err) {
    threw = err;
  }
  return threw;
}

// --- AC1: invalid (empty / non-numeric) range -> error message, no boxes ----

describe("AC1: empty or non-numeric range is rejected", () => {
  test("empty start and end shows an error and renders no boxes", () => {
    setRange("", "");
    window.addElements();
    jest.runAllTimers();

    expect(messageShown()).toBe(true);
    expect(boxes()).toHaveLength(0);
  });

  test("non-numeric start/end shows an error and renders no boxes", () => {
    setRange("abc", "xyz");
    window.addElements();
    jest.runAllTimers();

    expect(messageShown()).toBe(true);
    expect(boxes()).toHaveLength(0);
  });

  test("only one field filled (other empty) is still rejected", () => {
    setRange("3", "");
    window.addElements();
    jest.runAllTimers();

    expect(messageShown()).toBe(true);
    expect(boxes()).toHaveLength(0);
  });
});

// --- AC2: start > end -> error message, no boxes ----------------------------

describe("AC2: start greater than end is rejected", () => {
  test("start=10 end=5 shows an error and renders no boxes", () => {
    setRange(10, 5);
    window.addElements();
    jest.runAllTimers();

    expect(messageShown()).toBe(true);
    expect(boxes()).toHaveLength(0);
  });
});

// --- AC3: valid range renders exactly the right boxes, in order -------------

describe("AC3: valid range renders ordered boxes", () => {
  test("start=1 end=10 renders exactly 10 boxes labeled 1..10 left-to-right", () => {
    generate(1, 10);

    expect(boxes()).toHaveLength(10);
    expect(labels()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    // A valid range is not an error condition.
    expect(messageShown()).toBe(false);
  });
});

// --- AC4: in-range target ends highlighted green for every algorithm --------

describe("AC4: searching an in-range target ends green", () => {
  const algorithms = ["LinearSearch", "BinarySearch", "ExponentialSearch"];

  test.each(algorithms)(
    "%s finds 11 in range 1..15 and leaves box 11 green",
    (algo) => {
      generate(1, 15);
      document.getElementById("searchElement").value = "11";

      window[algo]();
      jest.runAllTimers();

      const green = greenBoxes();
      expect(green).toHaveLength(1);
      expect((green[0].textContent || "").trim()).toBe("11");
    }
  );
});

// --- AC5: absent target -> not-found message, nothing left green -------------

describe("AC5: searching an absent value reports not found", () => {
  const algorithms = ["LinearSearch", "BinarySearch", "ExponentialSearch"];

  test.each(algorithms)(
    "%s with target 99 (absent from 1..15) shows not-found and leaves no green box",
    (algo) => {
      generate(1, 15);
      document.getElementById("searchElement").value = "99";

      window[algo]();
      jest.runAllTimers();

      expect(messageShown()).toBe(true);
      expect(mentionsNotFound()).toBe(true);
      expect(greenBoxes()).toHaveLength(0);
    }
  );
});

// --- AC6: searching before any boxes exist must not break the page ----------

describe("AC6: searching with no boxes generated is handled gracefully", () => {
  const algorithms = ["LinearSearch", "BinarySearch", "ExponentialSearch"];

  test.each(algorithms)(
    "%s on a fresh page does not throw and keeps the page responsive",
    (algo) => {
      // No boxes generated; search element left blank.
      const err = runWithoutThrow(() => window[algo]());

      expect(err).toBeNull();
      // Nothing should have been rendered or mis-highlighted as a result.
      expect(boxes()).toHaveLength(0);
      expect(greenBoxes()).toHaveLength(0);

      // The app must still be usable afterwards: a valid generation still works.
      generate(1, 5);
      expect(boxes()).toHaveLength(5);
    }
  );
});
