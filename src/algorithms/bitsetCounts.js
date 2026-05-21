"use strict";

const { MAX_VALUE } = require("../constants");
const { countValues, expandCounts } = require("../common");
const { prefixedBytes, decodePrefixedBytes } = require("../base85");
const { writeVarint, readVarint } = require("../varint");

const prefix = "B";
const BITSET_LENGTH = Math.ceil(MAX_VALUE / 8);

function serialize(numbers) {
  const counts = countValues(numbers);
  const bitsetBytes = new Array(BITSET_LENGTH).fill(0);
  const countBytes = [];

  for (let index = 0; index < counts.length; index++) {
    const count = counts[index];
    if (count > 0) {
      bitsetBytes[index >> 3] |= 1 << (index & 7);
      writeVarint(count - 1, countBytes);
    }
  }

  return prefixedBytes(prefix, [...bitsetBytes, ...countBytes]);
}

function deserialize(text) {
  const bytes = decodePrefixedBytes(text, prefix);
  if (bytes.length < BITSET_LENGTH) {
    throw new Error("Bitset payload is too short");
  }

  const cursor = { index: BITSET_LENGTH };
  const counts = new Array(MAX_VALUE).fill(0);
  for (let index = 0; index < MAX_VALUE; index++) {
    if ((bytes[index >> 3] & (1 << (index & 7))) !== 0) {
      counts[index] = readVarint(bytes, cursor) + 1;
    }
  }

  return expandCounts(counts);
}

module.exports = {
  prefix,
  serialize,
  deserialize,
};
