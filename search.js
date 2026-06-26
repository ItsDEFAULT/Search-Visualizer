let isRunning = false;
let comparisons = 0;

function getDelay() {
  const speed = parseInt(document.getElementById("speedSlider").value) || 5;
  return Math.round(1100 - speed * 100); // speed 1 = 1000ms, speed 10 = 100ms
}

function setStatus(message, type) {
  const el = document.getElementById("statusMessage");
  if (!el) return;
  const classMap = {
    success: "text-success font-weight-bold",
    error: "text-danger font-weight-bold",
    warning: "text-warning font-weight-bold",
    info: "text-light",
  };
  el.className = classMap[type] || "text-light";
  el.textContent = message;
}

function setComparisons(count) {
  const el = document.getElementById("comparisonCounter");
  if (!el) return;
  el.textContent = count > 0 ? `Comparisons: ${count}` : "";
}

function matched(id) {
  const el = document.getElementById(id);
  if (el) el.className = "bg-success single_search_box";
}

function match(id) {
  const el = document.getElementById(id);
  if (el) el.className = "bg-danger single_search_box";
}

function range(id1, id2) {
  const el1 = document.getElementById(id1);
  const el2 = document.getElementById(id2);
  reset(
    document.getElementById("start").value,
    document.getElementById("end").value
  );
  let temp = el1;
  while (temp && temp !== el2.nextElementSibling) {
    temp.className = "bg-primary single_search_box";
    temp = temp.nextElementSibling;
  }
}

function reset(start, end) {
  const count = end - start + 1;
  const mainDiv = document.getElementById("searchMain");
  let box = mainDiv.firstElementChild;
  for (let z = 1; z <= count; ++z) {
    if (!box) break;
    box.className = "bg-warning single_search_box";
    box = box.nextElementSibling;
  }
}

function LinearSearch() {
  if (isRunning) {
    setStatus("A search is already running. Press Reset to start over.", "warning");
    return;
  }

  const start = parseInt(document.getElementById("start").value);
  const end = parseInt(document.getElementById("end").value);
  const search_ele = parseInt(document.getElementById("searchElement").value);
  const mainDiv = document.getElementById("searchMain");

  if (isNaN(search_ele)) {
    setStatus("Please enter a number to search.", "error");
    return;
  }
  if (!mainDiv || !mainDiv.firstElementChild) {
    setStatus("Generate the array first using the Start/End fields.", "error");
    return;
  }

  reset(start, end);
  isRunning = true;
  comparisons = 0;
  setStatus("Linear Search running…", "info");
  setComparisons(0);

  let box = mainDiv.firstElementChild;
  let value = box.firstElementChild.innerHTML;
  const delay = Math.max(50, Math.round(getDelay() / 5));

  function ls(val) {
    setTimeout(() => {
      comparisons++;
      setComparisons(comparisons);
      match(val);
      if (search_ele == val) {
        matched(val);
        setStatus(
          `Found ${search_ele} after ${comparisons} comparison${comparisons !== 1 ? "s" : ""}.`,
          "success"
        );
        isRunning = false;
        return;
      }
      box = box.nextElementSibling;
      if (!box) {
        setStatus(`${search_ele} not found in the array.`, "error");
        isRunning = false;
        return;
      }
      ls(box.firstElementChild.innerHTML);
    }, delay);
  }

  ls(value);
}

function BinarySearch(
  start = parseInt(document.getElementById("start").value),
  end = parseInt(document.getElementById("end").value),
  fromExponential = false
) {
  const search_ele = parseInt(document.getElementById("searchElement").value);

  if (!fromExponential) {
    if (isRunning) {
      setStatus("A search is already running. Press Reset to start over.", "warning");
      return;
    }
    if (isNaN(search_ele)) {
      setStatus("Please enter a number to search.", "error");
      return;
    }
    const mainDiv = document.getElementById("searchMain");
    if (!mainDiv || !mainDiv.firstElementChild) {
      setStatus("Generate the array first using the Start/End fields.", "error");
      return;
    }
    reset(start, end);
    isRunning = true;
    comparisons = 0;
    setStatus("Binary Search running…", "info");
    setComparisons(0);
  }

  const delay = getDelay();

  function bs(lo, hi) {
    setTimeout(() => {
      if (lo > hi) {
        setStatus(`${search_ele} not found in the array.`, "error");
        isRunning = false;
        return;
      }

      range(lo, hi);

      const mid = Math.floor((lo + hi) / 2);
      setTimeout(() => {
        comparisons++;
        setComparisons(comparisons);
        match(mid);
        if (search_ele === mid) {
          matched(mid);
          setStatus(
            `Found ${search_ele} after ${comparisons} comparison${comparisons !== 1 ? "s" : ""}.`,
            "success"
          );
          isRunning = false;
        } else if (search_ele < mid) {
          bs(lo, mid - 1);
        } else {
          bs(mid + 1, hi);
        }
      }, delay);
    }, delay);
  }

  bs(start, end);
}

function ExponentialSearch() {
  if (isRunning) {
    setStatus("A search is already running. Press Reset to start over.", "warning");
    return;
  }

  const start = parseInt(document.getElementById("start").value);
  const end = parseInt(document.getElementById("end").value);
  const search_ele = parseInt(document.getElementById("searchElement").value);
  const mainDiv = document.getElementById("searchMain");

  if (isNaN(search_ele)) {
    setStatus("Please enter a number to search.", "error");
    return;
  }
  if (!mainDiv || !mainDiv.firstElementChild) {
    setStatus("Generate the array first using the Start/End fields.", "error");
    return;
  }

  reset(start, end);
  isRunning = true;
  comparisons = 0;
  setStatus("Exponential Search running…", "info");

  const boxes = mainDiv.querySelectorAll(".single_search_box");
  const n = boxes.length;

  // Check first element
  comparisons++;
  setComparisons(comparisons);
  if (parseInt(boxes[0].firstElementChild.innerHTML) === search_ele) {
    matched(search_ele);
    setStatus(`Found ${search_ele} after ${comparisons} comparison.`, "success");
    isRunning = false;
    return;
  }

  // Exponential phase — double i until we exceed or reach the target
  let i = 1;
  while (i < n && parseInt(boxes[i].firstElementChild.innerHTML) <= search_ele) {
    comparisons++;
    i *= 2;
  }
  setComparisons(comparisons);

  if (i >= n) i = n - 1;

  const temp = [];
  for (let j = Math.floor(i / 2); j <= i; ++j) temp.push(boxes[j]);

  const rangeStart = parseInt(temp[0].firstElementChild.innerHTML);
  const rangeEnd = parseInt(temp[temp.length - 1].firstElementChild.innerHTML);

  BinarySearch(rangeStart, rangeEnd, true);
}
