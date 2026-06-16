# Search Visualizer

An interactive, browser-based visualizer for classic search algorithms. Enter a
range of numbers, then watch **Linear**, **Binary**, or **Exponential** search
walk the array — each compared element, search window, and final result is
color-coded in real time.

## How it works

The code is organized so that *what an algorithm does* is fully separate from
*how it's drawn* and *how it's animated*:

| File | Responsibility |
| --- | --- |
| `src/algorithms.js` | Pure search algorithms as **step-generators** (no DOM). The `ALGORITHMS` registry is the single source of truth for which searches exist. |
| `src/dom.js` | Renders the boxes and updates their state by array index. |
| `src/visualizer.js` | Plays a stream of steps as an animation; a new run cancels any in-flight one. |
| `src/app.js` | Wires input → array → registry-driven buttons → visualizer. |
| `index.html` / `style.css` | Markup and styling (Bootstrap + a little custom CSS). |

Each algorithm yields steps like `{ kind: 'visit', index }`,
`{ kind: 'range', lo, hi }`, `{ kind: 'found', index }`, or
`{ kind: 'notfound' }`. The visualizer maps those to box colors; the algorithms
never know the DOM exists, which is why they can be unit-tested headlessly.

### Adding a new algorithm

1. Write a generator `function* mySearch(values, target)` in `src/algorithms.js`
   that yields the step shapes above.
2. Append it to the `ALGORITHMS` array: `{ id: 'mine', label: 'My Search', run: mySearch }`.

A button appears automatically and the tests cover it on the next run — no HTML
or wiring changes needed.

## RUNBOOK

**Prerequisites:** [Node.js](https://nodejs.org/) 18+ (only for the dev server
and tests). No build step, no dependencies to install.

### Install

```bash
# Nothing to install — there are no third-party dependencies.
```

### Run

The app uses native ES modules, so it must be served over HTTP (opening
`index.html` from the filesystem will not load the modules). Serve the project
root with any static server, for example:

```bash
# Using Node (no install needed):
npx --yes serve -l 8000

# ...or using Python 3:
python -m http.server 8000
```

Then open <http://localhost:8000/> and:

1. Enter a **Starting Number** and **Ending Number**, click **Enter** to render
   the array.
2. Type a **Search Element**, then click **Linear / Binary / Exponential
   Search** to animate it.
3. Click **Reset** to start over.

### Test

The pure algorithms are covered by the built-in Node test runner:

```bash
node --test
```
