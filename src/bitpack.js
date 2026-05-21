"use strict";

function packBits(values, bitWidth) {
  const output = [];
  let buffer = 0;
  let bufferedBits = 0;
  const mask = (1 << bitWidth) - 1;

  for (const value of values) {
    if (value < 0 || value > mask) {
      throw new RangeError(`Value ${value} does not fit in ${bitWidth} bits`);
    }
    buffer |= value << bufferedBits;
    bufferedBits += bitWidth;

    while (bufferedBits >= 8) {
      output.push(buffer & 0xff);
      buffer >>= 8;
      bufferedBits -= 8;
    }
  }

  if (bufferedBits > 0) {
    output.push(buffer & 0xff);
  }

  return output;
}

function unpackBits(bytes, count, bitWidth, cursor = { index: 0 }) {
  const values = [];
  let buffer = 0;
  let bufferedBits = 0;
  const mask = (1 << bitWidth) - 1;

  while (values.length < count) {
    while (bufferedBits < bitWidth) {
      if (cursor.index >= bytes.length) {
        throw new Error("Unexpected end of bit-packed payload");
      }
      buffer |= bytes[cursor.index++] << bufferedBits;
      bufferedBits += 8;
    }

    values.push(buffer & mask);
    buffer >>= bitWidth;
    bufferedBits -= bitWidth;
  }

  return values;
}

function bitWidthFor(maxValue) {
  let width = 0;
  let limit = 1;
  while (limit <= maxValue) {
    width++;
    limit <<= 1;
  }
  return Math.max(width, 1);
}

module.exports = {
  packBits,
  unpackBits,
  bitWidthFor,
};
