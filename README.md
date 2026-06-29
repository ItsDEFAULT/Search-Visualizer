# Search Visualizer

A small static, client-side app that visualizes **Linear**, **Binary**, and
**Exponential** search over a contiguous, sorted integer range. Enter a starting and
ending number to render one box per integer in `[start, end]`, then search for a value
and watch the algorithm step through the boxes (visited boxes turn red, the match turns
green).

The app is plain HTML/CSS/JS (Bootstrap for styling) — no framework, build step, or
server is required.

## Files

- `index.html` — page markup and controls (range inputs, search input, buttons).
- `draw.js` — `addElements()` (renders the boxes) and `refresh()` (reset via reload).
- `search.js` — the three search algorithms plus the box-highlighting helpers.
- `style.css` / `bootstrap.min.css` — styling.
- `tests/enhancements.test.js` — Jest + jsdom behavioural suite for the hardened behaviour.

## Enhancements in this change

Robustness fixes only — the visual design, controls, and the three algorithms are
unchanged:

- **Input validation.** `addElements()` rejects empty / non-numeric input and inverted
  ranges (start > end) with a visible message and renders no boxes.
- **Clean re-generation.** Generating a new range clears any previously drawn boxes
  instead of stacking onto them.
- **Safe searching before generation.** Clicking any search button before boxes exist
  now harmlessly does nothing and keeps the page responsive, instead of throwing.

## RUNBOOK

### Prerequisites
- [Node.js](https://nodejs.org/) (includes `npm`/`npx`) — for the test suite.
- A modern desktop web browser — to run the app.

### Install (test dependencies)
```bash
npm install
```

### Run the app
The app is fully static — no server needed. Open `index.html` directly in a browser:
```bash
# macOS
open index.html
# Windows
start index.html
# Linux
xdg-open index.html
```
Then: enter a **Starting Number** and **Ending Number**, click **Enter** to render the
boxes, type a **Search Element**, and click **Linear / Binary / Exponential Search**.

### Test
```bash
npx jest tests/enhancements.test.js
```
Runs the behavioural suite (Jest + jsdom) covering input validation, ordered rendering,
successful/absent searches across all three algorithms, and graceful handling of
searching before any boxes exist. The command exits `0` when everything passes.
