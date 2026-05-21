"use strict";

const BASE85_ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&<>()[]{}@%$#";

const BASE85_INDEX = new Map(
  Array.from(BASE85_ALPHABET, (char, index) => [char, BigInt(index)])
);

function assertPrintableAscii(text) {
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    if (code < 32 || code > 126) {
      throw new Error("Serialized value contains non-printable ASCII");
    }
  }
}

function bigintToBase85(value) {
  if (value < 0n) {
    throw new RangeError("Cannot encode a negative bigint");
  }
  if (value === 0n) {
    return BASE85_ALPHABET[0];
  }

  const base = BigInt(BASE85_ALPHABET.length);
  let encoded = "";
  let rest = value;
  while (rest > 0n) {
    encoded = BASE85_ALPHABET[Number(rest % base)] + encoded;
    rest /= base;
  }
  return encoded;
}

function base85ToBigint(text) {
  const base = BigInt(BASE85_ALPHABET.length);
  let value = 0n;
  for (const char of text) {
    const digit = BASE85_INDEX.get(char);
    if (digit === undefined) {
      throw new Error(`Invalid base85 character: ${char}`);
    }
    value = value * base + digit;
  }
  return value;
}

function bytesToBase85(bytes) {
  let value = 1n;
  for (const byte of bytes) {
    value = (value << 8n) | BigInt(byte);
  }
  return bigintToBase85(value);
}

function base85ToBytes(text) {
  let value = base85ToBigint(text);
  const bytes = [];

  while (value > 1n) {
    bytes.push(Number(value & 0xffn));
    value >>= 8n;
  }

  if (value !== 1n) {
    throw new Error("Invalid byte payload");
  }

  bytes.reverse();
  return bytes;
}

function prefixedBytes(prefix, bytes) {
  const text = prefix + bytesToBase85(bytes);
  assertPrintableAscii(text);
  return text;
}

function decodePrefixedBytes(text, prefix) {
  if (!text.startsWith(prefix)) {
    throw new Error(`Expected ${prefix} prefix`);
  }
  return base85ToBytes(text.slice(1));
}

module.exports = {
  BASE85_ALPHABET,
  assertPrintableAscii,
  bigintToBase85,
  base85ToBigint,
  bytesToBase85,
  base85ToBytes,
  prefixedBytes,
  decodePrefixedBytes,
};
