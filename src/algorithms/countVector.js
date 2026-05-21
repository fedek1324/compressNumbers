"use strict";

const { MAX_VALUE } = require("../constants");
const { countValues, expandCounts } = require("../common");
const { prefixedBytes, decodePrefixedBytes } = require("../base85");
const { writeVarint, readVarint } = require("../varint");
const { packBits, unpackBits, bitWidthFor } = require("../bitpack");

const prefix = "R";

function makeRleBytes(counts) {
  const bytes = ["r".charCodeAt(0)];

  for (let index = 0; index < counts.length; ) {
    if (counts[index] === 0) {
      let runLength = 1;
      index++;
      while (index < counts.length && counts[index] === 0) {
        runLength++;
        index++;
      }
      writeVarint((runLength - 1) << 1, bytes);
    } else {
      writeVarint(((counts[index] - 1) << 1) | 1, bytes);
      index++;
    }
  }

  return bytes;
}

function makePackedBytes(counts) {
  const maxCount = Math.max(...counts);
  const width = bitWidthFor(maxCount);
  const bytes = ["p".charCodeAt(0), width];
  bytes.push(...packBits(counts, width));
  return bytes;
}

function serialize(numbers) {
  const counts = countValues(numbers);
  const candidates = [makeRleBytes(counts), makePackedBytes(counts)];
  const bytes = candidates.reduce((best, current) =>
    current.length < best.length ? current : best
  );
  return prefixedBytes(prefix, bytes);
}

function deserialize(text) {
  const bytes = decodePrefixedBytes(text, prefix);
  if (bytes.length === 0) {
    throw new Error("Count-vector payload is empty");
  }

  const mode = String.fromCharCode(bytes[0]);
  if (mode === "r") {
    const cursor = { index: 1 };
    const counts = [];

    while (counts.length < MAX_VALUE) {
      const code = readVarint(bytes, cursor);
      if ((code & 1) === 0) {
        const runLength = (code >> 1) + 1;
        for (let index = 0; index < runLength; index++) {
          counts.push(0);
        }
      } else {
        counts.push((code >> 1) + 1);
      }
    }

    if (counts.length !== MAX_VALUE) {
      throw new Error("Count-vector RLE overflow");
    }
    return expandCounts(counts);
  }

  if (mode === "p") {
    const width = bytes[1];
    const cursor = { index: 2 };
    const counts = unpackBits(bytes, MAX_VALUE, width, cursor);
    return expandCounts(counts);
  }

  throw new Error(`Unknown count-vector mode: ${mode}`);
}

module.exports = {
  prefix,
  serialize,
  deserialize,
};
