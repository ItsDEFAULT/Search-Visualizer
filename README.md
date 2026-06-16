# Search Visualizer

An interactive, browser-based visualizer for classic search algorithms. Generate a
range of numbers, pick a target, and watch **Linear**, **Binary**, or **Exponential**
search narrow in on it — comparisons, the active search window, eliminated elements,
and the final hit are colour-coded as the animation plays.

## How it works

The code is split into three small, decoupled layers so that new algorithms are
trivial to add and the core logic can be unit-tested without a browser:

| File             | Responsibility                                                                 |
| ---------------- | ------------------------------------------------------------------------------ |
| `algorithms.js`  | Pure search algorithms as **step generators** + the `Algorithms` registry.     |
| `grid.js`        | The view: renders boxes (addressed by index) and exposes `setState`/`setWindow`. |
| `app.js`         | A generic **animator** that plays any step stream, plus the UI wiring.         |

Each algorithm is a generator that *yields semantic steps* (`compare`, `range`,
`eliminate`, `found`, `notfound`) instead of touching the DOM. One animator renders
every algorithm, and the UI builds a button for each entry in the registry.

### Adding a new algorithm

1. Write a generator `function*(values, target)` in `algorithms.js` that yields steps.
2. Add one line to the `Algorithms` registry:
   ```js
   jump: { label: "Jump Search", run: jumpSearch, requiresSorted: true },
   ```

A button appears in the UI automatically, and the test suite covers it on the next run.

> Binary and exponential search require the input to be in ascending order. The app
> always generates a sorted range, so that invariant holds by construction.

## RUNBOOK

Prerequisites: a modern browser, and [Node.js](https://nodejs.org) (v18+) to run the
tests. No dependencies to install — `package.json` has none.

### Install

```bash
# Nothing to install; the project has no third-party dependencies.
npm install        # optional, succeeds as a no-op
```

### Run

Serve the folder over HTTP and open it in a browser. From the project root:

```bash
npm run serve      # serves http://localhost:8000 via Python's http.server
# then open http://localhost:8000 in your browser
```

Any static file server works. Alternatives if you don't have Python:

```bash
npx http-server -p 8000        # Node-based static server
# or simply open index.html directly in a browser (file://)
```

Usage: enter a **Starting** and **Ending** number, click **Generate**, type a
**Search Element**, then click one of the search buttons. Use the **Speed** slider to
control the animation pace and **Reset** to clear the highlights.

### Test

The pure algorithm generators are covered by Node's built-in test runner (no
dependencies):

```bash
npm test           # runs `node --test` over test/*.test.js
```

Expected: all suites pass (each algorithm is checked for present/absent elements,
first/last positions, empty input, and well-formed steps).
