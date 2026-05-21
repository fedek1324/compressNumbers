"use strict";

function writeVarint(value, output) {
  let rest = BigInt(value);
  if (rest < 0n) {
    throw new RangeError("Varint cannot be negative");
  }

  while (rest >= 0x80n) {
    output.push(Number((rest & 0x7fn) | 0x80n));
    rest >>= 7n;
  }
  output.push(Number(rest));
}

function readVarint(bytes, cursor) {
  let shift = 0n;
  let value = 0n;
  let index = cursor.index;

  while (index < bytes.length) {
    const byte = bytes[index++];
    value |= BigInt(byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) {
      cursor.index = index;
      return Number(value);
    }
    shift += 7n;
  }

  throw new Error("Unexpected end of varint");
}

module.exports = {
  writeVarint,
  readVarint,
};
