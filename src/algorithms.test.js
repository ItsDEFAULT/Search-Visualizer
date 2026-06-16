// Tests for the pure search algorithms. Run with: node --test
//
// Because the algorithms are generators that yield steps (rather than touching
// the DOM), we can drive them headlessly: collect the steps and assert on the
// terminal one.

import { test } from "node:test";
import assert from "node:assert/strict";
import { ALGORITHMS } from "./algorithms.js";

const ARRAY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// Returns the last step produced for a given target — 'found' or 'notfound'.
function outcome(run, values, target) {
  let last;
  for (const step of run(values, target)) last = step;
  return last;
}

for (const { id, run } of ALGORITHMS) {
  test(`${id}: finds an element present in the array`, () => {
    const result = outcome(run, ARRAY, 7);
    assert.equal(result.kind, "found");
    assert.equal(ARRAY[result.index], 7);
  });

  test(`${id}: finds the first element`, () => {
    const result = outcome(run, ARRAY, 1);
    assert.equal(result.kind, "found");
    assert.equal(ARRAY[result.index], 1);
  });

  test(`${id}: finds the last element`, () => {
    const result = outcome(run, ARRAY, 10);
    assert.equal(result.kind, "found");
    assert.equal(ARRAY[result.index], 10);
  });

  test(`${id}: reports a missing element`, () => {
    const result = outcome(run, ARRAY, 42);
    assert.equal(result.kind, "notfound");
  });

  test(`${id}: handles an empty array`, () => {
    const result = outcome(run, [], 1);
    assert.equal(result.kind, "notfound");
  });
}
