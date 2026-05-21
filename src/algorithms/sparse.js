"use strict";

const { MAX_VALUE } = require("../constants");
const { countValues, expandCounts } = require("../common");
const { prefixedBytes, decodePrefixedBytes } = require("../base85");
const { writeVarint, readVarint } = require("../varint");

const prefix = "S";

function serialize(numbers) {
  const counts = countValues(numbers);
  const bytes = [];
  const entries = [];
  let previousValue = 0;

  for (let index = 0; index < counts.length; index++) {
    const count = counts[index];
    if (count > 0) {
      const value = index + 1;
      entries.push([value - previousValue - 1, count - 1]);
      previousValue = value;
    }
  }

  writeVarint(entries.length, bytes);
  for (const [gapMinusOne, countMinusOne] of entries) {
    writeVarint(gapMinusOne, bytes);
    writeVarint(countMinusOne, bytes);
  }

  return prefixedBytes(prefix, bytes);
}

function deserialize(text) {
  const bytes = decodePrefixedBytes(text, prefix);
  const cursor = { index: 0 };
  const entryCount = readVarint(bytes, cursor);
  const counts = new Array(MAX_VALUE).fill(0);
  let value = 0;

  for (let entry = 0; entry < entryCount; entry++) {
    value += readVarint(bytes, cursor) + 1;
    const count = readVarint(bytes, cursor) + 1;
    if (value < 1 || value > MAX_VALUE) {
      throw new Error("Sparse payload decoded an invalid value");
    }
    counts[value - 1] = count;
  }

  return expandCounts(counts);
}

module.exports = {
  prefix,
  serialize,
  deserialize,
};
