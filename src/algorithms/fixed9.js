"use strict";

const { MAX_VALUE } = require("../constants");
const { validateNumbers, sortedNumbers } = require("../common");
const { prefixedBytes, decodePrefixedBytes } = require("../base85");
const { writeVarint, readVarint } = require("../varint");
const { packBits, unpackBits } = require("../bitpack");

const prefix = "F";

function serialize(numbers) {
  validateNumbers(numbers);
  const sorted = sortedNumbers(numbers);
  const bytes = [];
  writeVarint(sorted.length, bytes);
  bytes.push(...packBits(sorted.map((value) => value - 1), 9));
  return prefixedBytes(prefix, bytes);
}

function deserialize(text) {
  const bytes = decodePrefixedBytes(text, prefix);
  const cursor = { index: 0 };
  const count = readVarint(bytes, cursor);
  const packed = unpackBits(bytes, count, 9, cursor);
  return packed.map((value) => {
    if (value >= MAX_VALUE) {
      throw new Error("Decoded value is outside the allowed range");
    }
    return value + 1;
  });
}

module.exports = {
  prefix,
  serialize,
  deserialize,
};
