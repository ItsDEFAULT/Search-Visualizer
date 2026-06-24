# Search Visualizer

An interactive, browser-based visualizer for three classic search algorithms —
**linear**, **binary**, and **exponential** — over a sorted row of numbered
boxes. Enter a range, pick an algorithm, and watch it inspect and narrow the
boxes until it finds (or fails to find) the target.

Pure front-end: HTML + CSS (Bootstrap) + vanilla JavaScript ES modules. No build
step, no install required to run it.

## Architecture

The code separates **what** the algorithms do from **how** they're drawn, which
keeps each piece small and the logic unit-testable:

| File             | Responsibility                                                                 |
| ---------------- | ------------------------------------------------------------------------------ |
| `algorithms.js`  | **Pure** search logic — no DOM, no timers. Each function returns an ordered list of "steps" (`compare` / `range` / `found` / `notFound`). |
| `draw.js`        | Rendering layer — creates, clears, and recolours boxes. Knows no algorithms.   |
| `search.js`      | Orchestration — reads the form, validates input, runs an algorithm, and animates its steps. The only file that ties DOM + algorithms + timers together. |
| `constants.js`   | Single source of truth for CSS state classes, timings, and element ids.        |
| `index.html`     | Markup and the form. Buttons are wired up in JS (no inline handlers).          |
| `style.css`      | Fade-in animations and box styling.                                            |
| `tests/`         | Node built-in tests for the pure algorithms.                                   |

Because the algorithms emit data (steps) rather than touching the page directly,
they can be tested in isolation and reused by any renderer.

## RUNBOOK

### Prerequisites

- A modern web browser (ES modules required).
- [Node.js](https://nodejs.org/) **18+** — only needed to run the tests.
- Python 3 — only needed for the convenience static server below (any static
  server works).

### Install

No dependencies to install. The test runner and server use tools already on
your machine (Node's built-in test runner and Python's `http.server`).

```bash
# optional: nothing to download, but this confirms package.json is valid
npm install
```

### Run

The app uses ES modules, so it must be served over HTTP (opening `index.html`
via `file://` will be blocked by the browser's module CORS policy). Start any
static server from the project root:

```bash
# option A: Python (no install)
python -m http.server 8000

# option B: npm script wrapper for the same command
npm run serve

# option C: Node, if you prefer
npx serve .
```

Then open <http://localhost:8000> in your browser.

**Using the app:**

1. Enter a **Starting Number** and **Ending Number**, then click **Enter** to
   render the boxes.
2. Type a value into **Search Element**.
3. Click **Linear Search**, **Binary Search**, or **Exponential Search** to
   animate the search. Status (found / not found / validation errors) appears
   above the boxes.
4. Click **Reset** to clear the board.

### Test

```bash
npm test          # runs node --test over tests/
# or directly:
node --test
```

This exercises `algorithms.js` (correctness of each algorithm, not-found and
edge cases, and that emitted step indices stay in bounds). No browser or
dependencies needed.
