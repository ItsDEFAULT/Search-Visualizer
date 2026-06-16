# Search Visualizer

An interactive web app that animates **linear**, **binary**, and **exponential**
search over a row of numbered boxes. Build a range of numbers, type a value to
search for, and watch the algorithm narrow in on it.

Box colors show what the algorithm is doing:

| Color  | Meaning                          |
| ------ | -------------------------------- |
| Yellow | not visited / outside the window |
| Blue   | inside the current search window |
| Red    | being examined right now         |
| Green  | matched the target               |

## How it works

The code separates the three concerns that make a visualizer like this hard to
extend if they're fused together:

- **`src/algorithms.js`** — each search is a pure generator that yields
  visualization *steps* (`compare`, `range`, `found`, `notfound`). Algorithms
  never touch the DOM, so they're trivially unit-testable. A registry
  (`ALGORITHMS`) lists what's available.
- **`src/visualizer.js`** — owns the boxes and translates a step into Bootstrap
  color changes. The only module aware of the DOM.
- **`src/player.js`** — paces the steps with a delay and makes the animation
  cancellable (a new search supersedes the one in flight).
- **`src/app.js`** — reads the inputs, builds the algorithm buttons from the
  registry, and wires everything together.

### Adding a new algorithm

1. Write a generator in `src/algorithms.js` that yields the step shapes above.
2. Add it to the `ALGORITHMS` registry with a `label`.

A button appears automatically and the test suite covers it — no other changes.

## RUNBOOK

Requirements: a modern browser, plus **Node.js ≥ 18** to run the tests. The app
uses native ES modules, so it must be served over HTTP (opening `index.html`
via `file://` will not load the modules).

### Install

No dependencies to install — the app is plain HTML/CSS/JS and Bootstrap is
vendored as `bootstrap.min.css`.

```bash
# optional: register the npm "test" script alias
npm install
```

### Run

Serve the directory with any static file server, then open the printed URL:

```bash
# Python (bundled on most systems)
python -m http.server 8000
# then visit http://localhost:8000

# or, with Node installed:
npx --yes serve .
```

Usage: enter a **Starting Number** and **Ending Number**, click **Build**, type
a **Search Element**, then click one of the search buttons. **Reset** clears the
boxes.

### Test

The search algorithms are covered by Node's built-in test runner (no extra
dependencies):

```bash
node --test
# or
npm test
```
