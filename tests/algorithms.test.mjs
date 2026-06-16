// Tests for the pure search generators. Because the algorithms never touch the
// DOM, they run directly under Node with no browser or dependencies.

import test from "node:test";
import assert from "node:assert/strict";

import { ALGORITHMS } from "../src/algorithms.js";

/** Build a sorted ascending range [a, b]. */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Drain a generator and return its last (terminal) step. */
function lastStep(steps) {
  let last;
  for (const step of steps) last = step;
  return last;
}

for (const [key, algo] of Object.entries(ALGORITHMS)) {
  test(`${key}: finds a value at the start of the range`, () => {
    const values = range(1, 50);
    const step = lastStep(algo.fn(values, 1));
    assert.equal(step.type, "found");
    assert.equal(values[step.index], 1);
  });

  test(`${key}: finds a value in the middle of the range`, () => {
    const values = range(1, 50);
    const step = lastStep(algo.fn(values, 27));
    assert.equal(step.type, "found");
    assert.equal(values[step.index], 27);
  });

  test(`${key}: finds a value at the end of the range`, () => {
    const values = range(1, 50);
    const step = lastStep(algo.fn(values, 50));
    assert.equal(step.type, "found");
    assert.equal(values[step.index], 50);
  });

  test(`${key}: reports a missing value`, () => {
    const values = range(1, 50);
    const step = lastStep(algo.fn(values, 999));
    assert.equal(step.type, "notfound");
  });

  test(`${key}: every compare/found step targets a valid index`, () => {
    const values = range(0, 99);
    for (const step of algo.fn(values, 42)) {
      if (step.type === "compare" || step.type === "found") {
        assert.ok(step.index >= 0 && step.index < values.length, `index ${step.index} out of bounds`);
      }
    }
  });
}
