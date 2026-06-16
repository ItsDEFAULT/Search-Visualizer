// Turns a stream of algorithm steps into an animation by applying each step
// and pausing between them. Decoupled from any specific algorithm: it only
// understands the step shapes defined in algorithms.js.

import { resetStates, setState, setRange, showMessage } from "./dom.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function apply(step, values) {
  switch (step.kind) {
    case "range":
      setRange(step.lo, step.hi);
      break;
    case "visit":
      setState(step.index, "visit");
      break;
    case "found":
      setState(step.index, "found");
      showMessage(`Found ${values[step.index]} at position ${step.index}.`);
      break;
    case "notfound":
      showMessage("Element not found.");
      break;
  }
}

export function createPlayer({ delay = 450 } = {}) {
  // A monotonically increasing token lets a new run cancel one already in
  // flight: the old loop sees the token has changed and bails out.
  let activeRun = 0;

  async function play(steps, values) {
    const runId = ++activeRun;
    resetStates();
    showMessage("");

    for (const step of steps) {
      if (runId !== activeRun) return; // superseded by a newer run
      apply(step, values);
      await sleep(delay);
    }
  }

  return { play };
}
