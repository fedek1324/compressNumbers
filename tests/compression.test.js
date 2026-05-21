"use strict";

const assert = require("assert/strict");
const {
  MAX_VALUE,
  algorithms,
  serialize,
  deserialize,
  simpleSerialize,
  parseSimple,
  runTests,
} = require("../solution");

function sorted(numbers) {
  return [...numbers].sort((left, right) => left - right);
}

function assertSameMultiset(actual, expected) {
  assert.deepEqual(sorted(actual), sorted(expected));
}

function assertPrintableAscii(text) {
  for (const char of text) {
    const code = char.charCodeAt(0);
    assert.ok(code >= 32 && code <= 126, `non-printable char code ${code}`);
  }
}

function makePrng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function randomNumbers(count, seed) {
  const random = makePrng(seed);
  const numbers = [];
  for (let index = 0; index < count; index++) {
    numbers.push(1 + Math.floor(random() * MAX_VALUE));
  }
  return numbers;
}

function eachValueRepeated(times) {
  return Array.from({ length: MAX_VALUE * times }, (_, index) =>
    Math.floor(index / times) + 1
  );
}

function testAlgorithmRoundTrips() {
  const cases = [
    [],
    [1, 300, 237, 188],
    [1, 2, 3, 4, 5],
    [300, 300, 300, 1, 1],
    randomNumbers(50, 50),
    randomNumbers(100, 100),
    randomNumbers(500, 500),
    randomNumbers(1000, 1000),
    Array.from({ length: 9 }, (_, index) => index + 1),
    Array.from({ length: 90 }, (_, index) => index + 10),
    Array.from({ length: 201 }, (_, index) => index + 100),
    eachValueRepeated(3),
  ];

  for (const [name, algorithm] of Object.entries(algorithms)) {
    for (const numbers of cases) {
      const compressed = algorithm.serialize(numbers);

      assert.ok(
        compressed.startsWith(algorithm.prefix),
        `${name} should write its prefix`
      );
      assertPrintableAscii(compressed);
      assertSameMultiset(algorithm.deserialize(compressed), numbers);
    }
  }
}

function testAdaptiveCodec() {
  const cases = [
    [1, 300, 237, 188],
    randomNumbers(50, 7),
    randomNumbers(1000, 11),
    eachValueRepeated(3),
  ];

  for (const numbers of cases) {
    const compressed = serialize(numbers);
    assertPrintableAscii(compressed);
    assertSameMultiset(deserialize(compressed), numbers);

    const shortestLength = Math.min(
      ...Object.values(algorithms).map(
        (algorithm) => algorithm.serialize(numbers).length
      )
    );
    assert.equal(compressed.length, shortestLength);
  }
}

function testSimpleParsing() {
  assert.equal(simpleSerialize([1, 300, 237, 188]), "1,300,237,188");
  assert.deepEqual(parseSimple("1,300,237,188"), [1, 300, 237, 188]);
  assert.deepEqual(parseSimple(""), []);
}

function testInvalidInputs() {
  assert.throws(() => serialize([0]), /Expected integers/);
  assert.throws(() => serialize([301]), /Expected integers/);
  assert.throws(() => serialize([1.5]), /Expected integers/);
  assert.throws(() => serialize(new Array(1001).fill(1)), /Expected at most/);
  assert.throws(() => deserialize("Xabc"), /Unknown serialized prefix/);
}

function testReportRows() {
  const rows = runTests();
  assert.equal(rows.length, 10);

  for (const row of rows) {
    assert.ok(row.source.length > 0);
    assert.ok(row.compressed.length > 0);
    assert.ok(Number(row.ratio) > 0);
    assertPrintableAscii(row.compressed);
  }

  const rowsByName = new Map(rows.map((row) => [row.test, row]));
  assert.ok(Number(rowsByName.get("random 50").ratio) > 2);
  assert.ok(Number(rowsByName.get("random 100").ratio) > 2);
  assert.ok(Number(rowsByName.get("random 500").ratio) > 2);
  assert.ok(Number(rowsByName.get("random 1000").ratio) > 2);
  assert.ok(Number(rowsByName.get("each value three times").ratio) > 2);
}

function run() {
  const tests = [
    testAlgorithmRoundTrips,
    testAdaptiveCodec,
    testSimpleParsing,
    testInvalidInputs,
    testReportRows,
  ];

  for (const test of tests) {
    test();
    console.log(`ok - ${test.name}`);
  }

  console.log(`${tests.length} test groups passed`);
}

run();
