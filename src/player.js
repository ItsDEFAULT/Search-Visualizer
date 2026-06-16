// Paces a sequence of algorithm steps, applying each to the visualizer with a
// delay between them. Replaces the nested-setTimeout juggling the algorithms
// used to do themselves, and makes the animation cancellable.

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class Player {
  /** @param {import("./visualizer.js").Visualizer} visualizer */
  constructor(visualizer, { delayMs = 600 } = {}) {
    this.visualizer = visualizer;
    this.delayMs = delayMs;
    this.runId = 0; // bumped to invalidate any in-flight playback
  }

  /** Cancel the current playback, if any. */
  cancel() {
    this.runId++;
  }

  /**
   * Play `steps` (an iterable of algorithm steps). Starting a new playback
   * cancels the previous one. `onFinish` is called with the terminal step.
   */
  async play(steps, { onFinish } = {}) {
    const runId = ++this.runId;
    for (const step of steps) {
      if (runId !== this.runId) return; // superseded by a newer run
      this.visualizer.apply(step);

      if (step.type === "found" || step.type === "notfound") {
        onFinish?.(step);
        return;
      }
      await sleep(this.delayMs);
    }
  }
}
