/*
 * Zero-dependency tests for the pure search algorithms.
 * Run with: node test.js
 *
 * Because the algorithms are decoupled from the DOM, we can drive each one to
 * completion here and assert on the step stream it produces.
 */
const assert = require("assert");
const { ALGORITHMS } = require("./algorithms.js");

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("  ok - " + name);
}

// Drive a generator to its terminal step and report the outcome + the indices
// it probed (so we can sanity-check that, e.g., binary search probes few).
function run(algoKey, arr, target) {
  const probes = [];
  let outcome = { found: false };
  for (const step of ALGORITHMS[algoKey].run(arr, target)) {
    if (step.type === "probe") probes.push(step.index);
    if (step.type === "found") outcome = { found: true, index: step.index };
    if (step.type === "notfound") outcome = { found: false };
  }
  return { outcome, probes };
}

const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

for (const key of Object.keys(ALGORITHMS)) {
  test(`${key}: finds every present element at the right index`, () => {
    arr.forEach((value, index) => {
      const { outcome } = run(key, arr, value);
      assert.deepStrictEqual(outcome, { found: true, index });
    });
  });

  test(`${key}: reports not-found below, above, and inside gaps`, () => {
    [-5, 0, 11, 100].forEach((target) => {
      const { outcome } = run(key, arr, target);
      assert.strictEqual(outcome.found, false);
    });
  });

  test(`${key}: handles a single-element array`, () => {
    assert.strictEqual(run(key, [42], 42).outcome.found, true);
    assert.strictEqual(run(key, [42], 7).outcome.found, false);
  });

  test(`${key}: handles an empty array`, () => {
    assert.strictEqual(run(key, [], 1).outcome.found, false);
  });
}

// Binary/exponential should be sub-linear: never probe all 10 to find the last.
test("binary search probes are logarithmic", () => {
  const { probes } = run("binary", arr, 10);
  assert.ok(probes.length <= 4, `expected <=4 probes, got ${probes.length}`);
});

console.log(`\n${passed} tests passed.`);
