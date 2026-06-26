const MAX_ELEMENTS = 100;

function createBox(i) {
  const box = document.createElement("div");
  box.id = i;
  box.style.width = "50px";
  box.style.height = "50px";
  box.className = "bg-warning single_search_box";
  box.style.border = "2px solid #4a4a8a";
  box.style.display = "inline-block";
  box.appendChild(getNum(i));
  return box;
}

function getNum(number) {
  const el = document.createElement("h5");
  el.className = "single_search_box_text";
  el.innerHTML = number;
  return el;
}

function addElements() {
  const start = parseInt(document.getElementById("start").value);
  const end = parseInt(document.getElementById("end").value);

  if (isNaN(start) || isNaN(end)) {
    setStatus("Please enter valid starting and ending numbers.", "error");
    return;
  }
  if (end < start) {
    setStatus("Ending number must be greater than or equal to the starting number.", "error");
    return;
  }
  if (end - start + 1 > MAX_ELEMENTS) {
    setStatus(`Maximum ${MAX_ELEMENTS} elements allowed. Reduce the range and try again.`, "error");
    return;
  }

  // Reset search state for the new array
  isRunning = false;
  comparisons = 0;
  setStatus("", "info");
  setComparisons(0);

  // Clear any existing boxes
  mainBox.innerHTML = "";

  const count = end - start + 1;
  for (let i = start, timer = 1; timer <= count; ++i, ++timer) {
    const num = i; // capture per-iteration value for the closure
    setTimeout(() => {
      mainBox.appendChild(createBox(num));
    }, (1000 / 30) * timer);
  }
}

function refresh() {
  location.reload();
}

const body = document.querySelector("body");
const mainBox = body.querySelector("#searchMain");
