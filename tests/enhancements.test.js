/**
 * Test-first suite for the Search Visualizer "Enhancements" work.
 *
 * These tests pin the DESIRED behaviour described by the acceptance criteria.
 * They run the real draw.js / search.js against a jsdom DOM with fake timers so
 * the setTimeout-driven animations can be flushed deterministically.
 *
 * Several tests are expected to FAIL against the current code — that is the
 * point of test-first: they describe the bugs the enhancement must fix
 * (regenerate-not-append, input validation, reliable found/not-found feedback,
 * animation cancellation, clean reset).
 */

const h = require("./helpers/app");

const NOT_FOUND_RE = /not\s*found/i;
const GTE_RE =/(greater than or equal|>=|at least|not.*(less|smaller))/i;
const VALIDATION_RE = /(valid|number|numeric|empty|enter|required|provide|missing)/i;

let consoleErrorSpy;

beforeEach(() => {
  jest.useFakeTimers();
  h.setupDom();
  // Mock alert so "messages" are observable and jsdom doesn't warn.
  window.alert = jest.fn();
  consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  h.loadApp();
});

afterEach(() => {
  consoleErrorSpy.mockRestore();
  jest.clearAllTimers();
  jest.useRealTimers();
});

// ---------------------------------------------------------------------------
// AC1 — Enter renders exactly N boxes labelled in order.
// ---------------------------------------------------------------------------
describe("AC1: generating a fresh array", () => {
  test("Starting=1, Ending=10 renders exactly 10 boxes labelled 1..10 in order", () => {
    document.getElementById("start").value = "1";
    document.getElementById("end").value = "10";

    global.addElements();
    jest.runAllTimers();

    expect(h.getLabels()).toEqual(
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// AC2 — Re-entering regenerates (clears prior boxes), does not append.
// ---------------------------------------------------------------------------
describe("AC2: regenerating with new bounds", () => {
  test("1..10 then 1..5 yields exactly 5 boxes (1..5) with no leftovers/duplicates", () => {
    h.generateArray(1, 10);
    expect(h.getBoxes()).toHaveLength(10);

    document.getElementById("start").value = "1";
    document.getElementById("end").value = "5";
    global.addElements();
    jest.runAllTimers();

    expect(h.getLabels()).toEqual(["1", "2", "3", "4", "5"]);
    // No duplicate ids left from the prior run.
    expect(document.querySelectorAll('[id="10"]')).toHaveLength(0);
    expect(document.querySelectorAll('[id="1"]')).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// AC3 — Empty / non-numeric bounds: validation message, no boxes, no error.
// ---------------------------------------------------------------------------
describe("AC3: invalid array bounds", () => {
  test("empty Starting/Ending shows a validation message and renders no boxes", () => {
    document.getElementById("start").value = "";
    document.getElementById("end").value = "";

    global.addElements();
    jest.runAllTimers();

    expect(h.getBoxes()).toHaveLength(0);
    expect(h.messagesMatching(VALIDATION_RE).length).toBeGreaterThanOrEqual(1);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  test("non-numeric bounds show a validation message and produce no NaN boxes", () => {
    document.getElementById("start").value = "abc";
    document.getElementById("end").value = "xyz";

    global.addElements();
    jest.runAllTimers();

    expect(h.getBoxes()).toHaveLength(0);
    expect(h.getLabels()).not.toContain("NaN");
    expect(h.messagesMatching(VALIDATION_RE).length).toBeGreaterThanOrEqual(1);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// AC4 — End < Start: clear "end must be >= start" message, no boxes.
// ---------------------------------------------------------------------------
describe("AC4: reversed range (end < start)", () => {
  test("Starting=10, Ending=1 shows a >=-message and renders no boxes", () => {
    document.getElementById("start").value = "10";
    document.getElementById("end").value = "1";

    global.addElements();
    jest.runAllTimers();

    expect(h.getBoxes()).toHaveLength(0);
    expect(h.messagesMatching(GTE_RE).length).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// AC5 — Linear search, element present: ends highlighted as match.
// ---------------------------------------------------------------------------
describe("AC5: linear search hit", () => {
  test("searching 7 in 1..10 highlights box 7 as success, no not-found message", () => {
    h.generateArray(1, 10);
    document.getElementById("searchElement").value = "7";

    global.LinearSearch();
    jest.runAllTimers();

    expect(h.isMatchHighlighted(h.boxLabelled(7))).toBe(true);
    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(0);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// AC6 — Linear search, element absent: single not-found message, no crash.
// ---------------------------------------------------------------------------
describe("AC6: linear search miss", () => {
  test("searching 99 in 1..10 shows exactly one not-found message and no success highlight", () => {
    h.generateArray(1, 10);
    document.getElementById("searchElement").value = "99";

    global.LinearSearch();
    jest.runAllTimers();

    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(1);
    expect(h.getBoxes().some((b) => b.classList.contains("bg-success"))).toBe(false);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// AC7 — Binary search, element present.
// ---------------------------------------------------------------------------
describe("AC7: binary search hit", () => {
  test("searching 12 in 1..15 highlights box 12 as success, no not-found message", () => {
    h.generateArray(1, 15);
    document.getElementById("searchElement").value = "12";

    global.BinarySearch();
    jest.runAllTimers();

    expect(h.isMatchHighlighted(h.boxLabelled(12))).toBe(true);
    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(0);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// AC8 — Binary search, out of range.
// ---------------------------------------------------------------------------
describe("AC8: binary search miss", () => {
  test("searching 20 in 1..15 shows exactly one not-found message and no success highlight", () => {
    h.generateArray(1, 15);
    document.getElementById("searchElement").value = "20";

    global.BinarySearch();
    jest.runAllTimers();

    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(1);
    expect(h.getBoxes().some((b) => b.classList.contains("bg-success"))).toBe(false);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// AC9 — Exponential search: hit highlights match; out-of-range -> one miss msg.
// ---------------------------------------------------------------------------
describe("AC9: exponential search", () => {
  test("searching 14 in 1..20 highlights box 14 as success", () => {
    h.generateArray(1, 20);
    document.getElementById("searchElement").value = "14";

    global.ExponentialSearch();
    jest.runAllTimers();

    expect(h.isMatchHighlighted(h.boxLabelled(14))).toBe(true);
    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(0);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  test("searching an out-of-range value in 1..20 shows exactly one not-found message", () => {
    h.generateArray(1, 20);
    document.getElementById("searchElement").value = "99";

    global.ExponentialSearch();
    jest.runAllTimers();

    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(1);
    expect(h.getBoxes().some((b) => b.classList.contains("bg-success"))).toBe(false);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// AC10 — Empty / non-numeric search element: validation, no animation.
// ---------------------------------------------------------------------------
describe("AC10: invalid search element", () => {
  for (const fn of ["LinearSearch", "BinarySearch", "ExponentialSearch"]) {
    test(`empty search element via ${fn}: validation message and no animation scheduled`, () => {
      h.generateArray(1, 10);
      document.getElementById("searchElement").value = "";

      expect(() => global[fn]()).not.toThrow();

      // No animation should have been queued.
      expect(jest.getTimerCount()).toBe(0);
      jest.runAllTimers();

      expect(h.anyHighlighted()).toBe(false);
      expect(h.messagesMatching(VALIDATION_RE).length).toBeGreaterThanOrEqual(1);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    test(`non-numeric search element via ${fn}: validation message and no animation`, () => {
      h.generateArray(1, 10);
      document.getElementById("searchElement").value = "foo";

      expect(() => global[fn]()).not.toThrow();
      expect(jest.getTimerCount()).toBe(0);
      jest.runAllTimers();

      expect(h.anyHighlighted()).toBe(false);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  }
});

// ---------------------------------------------------------------------------
// AC11 — Searching before any array exists: prompt to generate, no crash.
// ---------------------------------------------------------------------------
describe("AC11: search with no array generated", () => {
  for (const fn of ["LinearSearch", "BinarySearch", "ExponentialSearch"]) {
    test(`${fn} on a fresh page prompts to generate an array and does not crash`, () => {
      document.getElementById("searchElement").value = "5";

      expect(() => {
        global[fn]();
        jest.runAllTimers();
      }).not.toThrow();

      expect(h.getBoxes()).toHaveLength(0);
      expect(h.shownMessages().length).toBeGreaterThanOrEqual(1);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  }
});

// ---------------------------------------------------------------------------
// AC12 — Starting a new action cancels a running animation's pending steps.
// ---------------------------------------------------------------------------
describe("AC12: cancelling an in-flight animation", () => {
  test("Reset during a running search cancels pending steps (no stale highlight, no late message)", () => {
    h.generateArray(1, 10);
    document.getElementById("searchElement").value = "99";

    global.LinearSearch();
    expect(jest.getTimerCount()).toBeGreaterThan(0); // animation in flight

    window.alert.mockClear();
    consoleErrorSpy.mockClear();

    global.refresh(); // Reset
    jest.runAllTimers(); // any *cancelled* steps must not apply

    expect(h.anyHighlighted()).toBe(false);
    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(0);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  test("starting a second search cancels the first so colours do not conflict", () => {
    h.generateArray(1, 10);

    document.getElementById("searchElement").value = "99"; // miss -> long animation
    global.LinearSearch();
    expect(jest.getTimerCount()).toBeGreaterThan(0);

    window.alert.mockClear();
    document.getElementById("searchElement").value = "3"; // hit
    global.LinearSearch();
    jest.runAllTimers();

    // Final state reflects only the second search: 3 is the match, nothing else.
    expect(h.isMatchHighlighted(h.boxLabelled(3))).toBe(true);
    const successes = h.getBoxes().filter((b) => b.classList.contains("bg-success"));
    expect(successes).toHaveLength(1);
    expect(h.messagesMatching(NOT_FOUND_RE)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// AC13 — Reset returns the visualizer to a clean initial state.
// ---------------------------------------------------------------------------
describe("AC13: reset after a completed search", () => {
  test("Reset clears highlights/boxes and leaves inputs ready", () => {
    h.generateArray(1, 10);
    document.getElementById("searchElement").value = "7";
    global.LinearSearch();
    jest.runAllTimers();
    expect(h.isMatchHighlighted(h.boxLabelled(7))).toBe(true); // dirty state

    consoleErrorSpy.mockClear();
    global.refresh(); // Reset
    jest.runAllTimers();

    // Either the boxes are cleared, or they are all restored to a neutral colour.
    expect(h.anyHighlighted()).toBe(false);

    // Inputs remain present and usable for a new run.
    const start = document.getElementById("start");
    const end = document.getElementById("end");
    const search = document.getElementById("searchElement");
    expect(start).not.toBeNull();
    expect(end).not.toBeNull();
    expect(search).not.toBeNull();
    expect(start.disabled).toBeFalsy();

    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});
