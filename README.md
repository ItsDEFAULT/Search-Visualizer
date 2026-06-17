# Search Visualizer

An interactive web app that animates **linear**, **binary**, and **exponential**
search over a row of numbered boxes. Build a range, type a value to find, and
watch the algorithm probe, eliminate, and locate it — colour-coded step by step.

## How it works

The code is split into two layers so the algorithms stay pure and testable:

| File             | Responsibility                                                                 |
| ---------------- | ------------------------------------------------------------------------------ |
| `algorithms.js`  | Pure search algorithms as **step generators** `(arr, target) → steps`, plus the `ALGORITHMS` registry. No DOM. |
| `visualizer.js`  | The view: builds the boxes, animates the step stream, and renders one button per registered algorithm. The only file that touches the DOM. |
| `index.html`     | Markup + Bootstrap.                                                            |
| `style.css`      | Box layout, state-colour transitions, status line.                             |
| `test.js`        | Zero-dependency tests that drive each algorithm and assert on its steps.        |

Each algorithm yields a stream of steps (`window`, `probe`, `reject`, `found`,
`notfound`). The visualizer maps each step to a Bootstrap colour, and the tests
consume the same stream to check correctness — neither knows about the other.

### Adding a new search algorithm

1. Write a generator in `algorithms.js` with the signature `(arr, target)` that
   `yield`s the step shapes documented at the top of that file.
2. Add one entry to the `ALGORITHMS` registry.

That's it — its button appears in the UI automatically and the test suite picks
it up on the next run. No HTML or wiring changes needed.

## RUNBOOK

Requirements: a modern browser. For the local server, **Python 3**; for the
tests, **Node.js** (any recent version). No `npm install` is needed — there are
no dependencies.

### Install

```bash
# No build step and no dependencies to install.
# (Optional) confirm the toolchain is present:
node --version
python --version
```

### Run

Serve the folder over HTTP and open it in a browser:

```bash
# from the project directory
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

Or, equivalently, via the npm script:

```bash
npm start          # runs: python -m http.server 8000
```

You can also just open `index.html` directly in a browser — it has no build
step — but serving over HTTP avoids any `file://` quirks.

**Using the app:** enter a *Starting* and *Ending* number, click **Build**, type
a value into *Search Element*, then click a search button. **Reset** clears
everything.

### Test

```bash
node test.js
# or:
npm test
```

Expected output ends with `13 tests passed.`
