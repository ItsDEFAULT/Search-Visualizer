# Search Visualizer

A browser-based tool that animates Linear Search, Binary Search, and Exponential Search on a sorted integer array.

## Features

- Animated step-by-step visualization of three search algorithms
- **Color legend**: yellow = unvisited, blue = current search range, red = element being checked, green = found
- **Comparison counter** showing how many comparisons each algorithm took
- **Speed control** slider (slow → fast)
- Inline status messages instead of browser `alert()` dialogs
- Input validation with a 100-element cap to keep performance smooth

## RUNBOOK

### Requirements

A modern web browser (Chrome, Firefox, Safari, Edge). No build tools or server required.

### Install

```bash
git clone <repo-url>
cd <repo-directory>
```

No dependencies to install — all assets are self-contained.

### Run

**Option A — open directly in a browser:**

```bash
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows
```

**Option B — serve over HTTP (avoids any browser file:// quirks):**

```bash
# Python 3
python3 -m http.server 8080

# Node.js (if npx is available)
npx serve .
```

Then open `http://localhost:8080` in your browser.

### Usage

1. Enter a **Start** and **End** number (e.g. 1–20) and click **Enter** to generate the array.
2. Type a number to find in the **Search** field.
3. Click **Linear**, **Binary**, or **Exponential** to run that algorithm.
4. Adjust the **Speed** slider before or between runs.
5. Click **Reset** to clear the page and start over.

### Test

There are no automated tests. Verify manually:

| Scenario | Expected |
|---|---|
| Search for a number in the array | Element turns green; comparison count shown |
| Search for a number not in the array | Status bar shows "not found" message |
| Enter a range > 100 elements | Error message; no boxes generated |
| End < Start | Error message; no boxes generated |
| Click a search button before generating array | Error message |
| Click a search button while a search is running | Warning message; search not started |
