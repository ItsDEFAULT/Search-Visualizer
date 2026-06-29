# Search Visualizer

A small, fully client-side visualizer for three classic search algorithms —
**Linear**, **Binary**, and **Exponential** — over a contiguous range of
integers. Enter a `Start..End` range to render a row of numbered boxes, type a
target, and watch the algorithm animate as it probes the array.

Box colours follow Bootstrap conventions:

| Colour                | Meaning                                   |
| --------------------- | ----------------------------------------- |
| `bg-warning` (yellow) | neutral / unvisited                       |
| `bg-primary` (blue)   | current search window (binary range)      |
| `bg-danger` (red)     | probe — the box being examined right now  |
| `bg-success` (green)  | match                                     |

The data model is intentionally simple: a contiguous ascending integer range
where each box's id and label both equal its value. Binary and Exponential
search rely on that ordering.

## Features / behaviour

- **Generate** a fresh array on every Enter — re-running clears the previous
  boxes (no leftovers or duplicates).
- **Input validation** with clear inline messages for empty / non-numeric
  bounds, reversed ranges (`End < Start`), oversized ranges, and empty /
  non-numeric search elements.
- **Reliable found / not-found feedback** for all three algorithms (exactly one
  message per search).
- **Animation cancellation**: starting a new search or clicking Reset aborts the
  previous run's pending steps, so box colours never overlap or conflict.
- **Reset** returns the visualizer to a clean initial state.

## Project layout

| File                | Purpose                                                            |
| ------------------- | ------------------------------------------------------------------ |
| `index.html`        | Page markup, controls, and the inline `#message` region.           |
| `draw.js`           | Array generation, shared helpers, animation scheduling/cancel.     |
| `search.js`         | Linear / Binary / Exponential search animations.                   |
| `style.css`         | Layout, fade-in animation, and message styling.                    |
| `bootstrap.min.css` | Bundled Bootstrap (no CDN / network needed).                       |
| `tests/`            | Jest + jsdom test suite pinning the acceptance criteria.           |

## RUNBOOK

This is a static site with **no build step** and **no runtime dependencies**.
The only dependencies (Jest + jsdom) are for running the test suite.

### Install (for running tests)

```bash
npm install
```

### Run the app

Open `index.html` directly in a modern desktop browser (Chrome, Firefox, Edge):

```bash
# macOS
open index.html
# Windows
start index.html
# Linux
xdg-open index.html
```

Or serve it statically from the project root:

```bash
npx serve .
# then visit the printed URL (e.g. http://localhost:3000)
```

How to use: enter a **Starting** and **Ending** number and click **Enter** to
build the array, type a **Search Element**, then click **Linear Search**,
**Binary Search**, or **Exponential Search**. **Reset** clears everything.

### Test

```bash
npx jest tests/enhancements.test.js
```

Or run the full suite via the npm script:

```bash
npm test
```
