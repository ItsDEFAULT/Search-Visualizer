"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { STEP, Algorithms } = require("../algorithms.js");

/** Drive a generator to completion and collect its steps. */
function collect(gen) {
  return [...gen];
}

/** The index a search settled on, or null if it reported NOTFOUND. */
function resultIndex(steps) {
  const last = steps[steps.length - 1];
  if (last.kind === STEP.FOUND) return last.index;
  if (last.kind === STEP.NOTFOUND) return null;
  throw new Error(`generator did not terminate, last step: ${JSON.stringify(last)}`);
}

const range = (start, end) => {
  const out = [];
  for (let n = start; n <= end; n++) out.push(n);
  return out;
};

for (const [key, algo] of Object.entries(Algorithms)) {
  test(`${key}: finds a present element and reports its index`, () => {
    const values = range(1, 20);
    const steps = collect(algo.run(values, 7));
    const idx = resultIndex(steps);
    assert.notEqual(idx, null, "expected the element to be found");
    assert.equal(values[idx], 7, "reported index must point at the target");
  });

  test(`${key}: reports NOTFOUND for an absent element`, () => {
    const steps = collect(algo.run(range(1, 20), 999));
    assert.equal(resultIndex(steps), null);
  });

  test(`${key}: finds the first element`, () => {
    const values = range(5, 15);
    const idx = resultIndex(collect(algo.run(values, 5)));
    assert.equal(idx, 0);
  });

  test(`${key}: finds the last element`, () => {
    const values = range(5, 15);
    const idx = resultIndex(collect(algo.run(values, 15)));
    assert.equal(idx, values.length - 1);
  });

  test(`${key}: handles an empty array`, () => {
    assert.equal(resultIndex(collect(algo.run([], 1))), null);
  });

  test(`${key}: every step is well-formed`, () => {
    for (const step of algo.run(range(1, 16), 11)) {
      assert.ok(Object.values(STEP).includes(step.kind), `unknown step kind ${step.kind}`);
      if (step.kind === STEP.COMPARE || step.kind === STEP.ELIMINATE) {
        assert.equal(typeof step.index, "number");
      }
      if (step.kind === STEP.RANGE) {
        assert.ok(step.lo <= step.hi, "range lo must be ≤ hi");
      }
    }
  });
}
