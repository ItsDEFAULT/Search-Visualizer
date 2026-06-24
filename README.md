# Search Visualizer

A tiny, dependency-free web app that animates how three search algorithms walk
through a sorted range of numbers:

- **Linear Search** — scans left to right, one box at a time.
- **Binary Search** — repeatedly halves the active window (highlighted in blue).
- **Exponential Search** — doubles a bound until it passes the target, then
  binary-searches that window.

Each box is colored as the search runs: **yellow** = untouched, **blue** =
active window, **red** = just inspected, **green** = found.

## Project layout

| File                | Responsibility                                             |
| ------------------- | ---------------------------------------------------------- |
| `index.html`        | Markup + Bootstrap layout, wires buttons to functions.     |
| `draw.js`           | Shared DOM helpers, constants, and box rendering.          |
| `search.js`         | The three search algorithms + box-coloring helpers.        |
| `style.css`         | Box geometry and the fade-in animation.                    |
| `bootstrap.min.css` | Vendored Bootstrap (no CDN / build step required).         |

`draw.js` loads before `search.js` and exposes the shared helpers
(`byId`, `searchMain`, `getRange`, `getTarget`, and the timing constants) that
`search.js` builds on.

## RUNBOOK

### Install

No installation, package manager, or build step — it's a static site.

### Run

It works by opening the file directly, but serving it over HTTP avoids any
`file://` quirks. From this directory:

```bash
# Python 3 (built in on most systems)
python -m http.server 8000
```

Then open <http://localhost:8000/> in a browser.

To open without a server, just load `index.html` in your browser.

### Test (manual verification)

There is no automated test suite. Verify in the browser:

1. Enter a **Starting Number** (e.g. `1`) and **Ending Number** (e.g. `30`),
   then click **Enter** — boxes `1..30` cascade in.
2. Type a value into **Search Element** (e.g. `17`).
3. Click each algorithm and confirm the target ends up **green**:
   - **Linear Search** turns boxes red left to right, stopping at `17`.
   - **Binary Search** highlights the active window in blue and halves it.
   - **Exponential Search** doubles its bound, then binary-searches the window.
4. Search for a value outside the range (e.g. `99`) and confirm the
   "not found" alert appears.
5. Click **Reset** to reload and start over.
