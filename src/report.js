"use strict";

const { MAX_VALUE } = require("./constants");
const { simpleSerialize, sameMultiset } = require("./common");
const { algorithms, serialize, deserialize } = require("./codec");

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

function compressionRatio(source, compressed) {
  if (compressed.length === 0) {
    return Infinity;
  }
  return source.length / compressed.length;
}

function testCases() {
  return [
    ["short sample", [1, 300, 237, 188]],
    ["short ascending", [1, 2, 3, 4, 5]],
    ["random 50", randomNumbers(50, 50)],
    ["random 100", randomNumbers(100, 100)],
    ["random 500", randomNumbers(500, 500)],
    ["random 1000", randomNumbers(1000, 1000)],
    ["one-digit values", Array.from({ length: 9 }, (_, index) => index + 1)],
    ["two-digit values", Array.from({ length: 90 }, (_, index) => index + 10)],
    [
      "three-digit values",
      Array.from({ length: 201 }, (_, index) => index + 100),
    ],
    [
      "each value three times",
      Array.from({ length: MAX_VALUE * 3 }, (_, index) =>
        Math.floor(index / 3) + 1
      ),
    ],
  ];
}

function runTests({ showAllAlgorithms = false } = {}) {
  const rows = [];

  for (const [title, numbers] of testCases()) {
    const source = simpleSerialize(numbers);
    const selected = serialize(numbers);
    const selectedDecoded = deserialize(selected);

    if (!sameMultiset(numbers, selectedDecoded)) {
      throw new Error(`Round-trip failed for ${title}`);
    }

    rows.push({
      test: title,
      algorithm: selected[0],
      source,
      compressed: selected,
      sourceLength: source.length,
      compressedLength: selected.length,
      ratio: compressionRatio(source, selected).toFixed(2),
    });

    if (showAllAlgorithms) {
      for (const [name, algorithm] of Object.entries(algorithms)) {
        const compressed = algorithm.serialize(numbers);
        const decoded = algorithm.deserialize(compressed);
        if (!sameMultiset(numbers, decoded)) {
          throw new Error(`${name} failed for ${title}`);
        }

        rows.push({
          test: `${title} / ${name}`,
          algorithm: compressed[0],
          source,
          compressed,
          sourceLength: source.length,
          compressedLength: compressed.length,
          ratio: compressionRatio(source, compressed).toFixed(2),
        });
      }
    }
  }

  return rows;
}

function printReport(rows) {
  for (const row of rows) {
    console.log(`TEST: ${row.test}`);
    console.log(`ORIGINAL: ${row.source}`);
    console.log(`COMPRESSED: ${row.compressed}`);
    console.log(
      `RATIO: ${row.ratio} (${row.sourceLength} / ${row.compressedLength}, algorithm ${row.algorithm})`
    );
    console.log("");
  }
}

module.exports = {
  makePrng,
  randomNumbers,
  compressionRatio,
  testCases,
  runTests,
  printReport,
};
