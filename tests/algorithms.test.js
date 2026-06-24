// Tests for the pure search algorithms. No browser needed — these run under
// Node's built-in test runner (`node --test`), no dependencies to install.

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  linearSearch,
  binarySearch,
  exponentialSearch,
  StepKind,
} from "../algorithms.js";

const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Pull the FOUND step (if any) out of a step list. */
const foundStep = (steps) => steps.find((s) => s.kind === StepKind.FOUND);
const isNotFound = (steps) => steps.at(-1).kind === StepKind.NOT_FOUND;

for (const [name, search] of Object.entries({
  linearSearch,
  binarySearch,
  exponentialSearch,
})) {
  test(`${name}: finds every present element at the right index`, () => {
    VALUES.forEach((value, index) => {
      const steps = search(VALUES, value);
      const hit = foundStep(steps);
      assert.ok(hit, `${name} should report a FOUND step for ${value}`);
      assert.equal(hit.index, index, `${name} should locate ${value} at index ${index}`);
      assert.equal(VALUES[hit.index], value);
    });
  });

  test(`${name}: reports NOT_FOUND for an absent element`, () => {
    for (const target of [-5, 0, 11, 100]) {
      const steps = search(VALUES, target);
      assert.ok(isNotFound(steps), `${name} should end in NOT_FOUND for ${target}`);
      assert.equal(foundStep(steps), undefined);
    }
  });

  test(`${name}: handles an empty array`, () => {
    const steps = search([], 1);
    assert.ok(isNotFound(steps));
  });

  test(`${name}: handles a single-element array`, () => {
    assert.equal(foundStep(search([42], 42)).index, 0);
    assert.ok(isNotFound(search([42], 7)));
  });
}

test("binarySearch: emits a RANGE step for the active window", () => {
  const steps = binarySearch(VALUES, 7);
  assert.ok(steps.some((s) => s.kind === StepKind.RANGE));
});

test("step indices always stay within bounds", () => {
  for (const search of [linearSearch, binarySearch, exponentialSearch]) {
    for (const target of [1, 5, 10, 99]) {
      for (const step of search(VALUES, target)) {
        if (step.kind === StepKind.COMPARE || step.kind === StepKind.FOUND) {
          assert.ok(step.index >= 0 && step.index < VALUES.length);
        }
        if (step.kind === StepKind.RANGE) {
          assert.ok(step.lo >= 0 && step.hi < VALUES.length && step.lo <= step.hi);
        }
      }
    }
  }
});
