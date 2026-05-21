"use strict";

const { MAX_VALUE, MAX_LENGTH } = require("../constants");
const { countValues, expandCounts } = require("../common");
const {
  assertPrintableAscii,
  bigintToBase85,
  base85ToBigint,
} = require("../base85");
const {
  binom,
  rankCombination,
  unrankCombination,
} = require("../combinatorics");

const prefix = "M";

function serialize(numbers) {
  const counts = countValues(numbers);
  const itemCount = numbers.length;
  const totalSlots = itemCount + MAX_VALUE - 1;
  const barCount = MAX_VALUE - 1;
  const positions = [];
  let starsBefore = 0;

  for (let index = 0; index < MAX_VALUE - 1; index++) {
    starsBefore += counts[index];
    positions.push(starsBefore + index);
  }

  const rank = rankCombination(positions, totalSlots, barCount);
  const payload = rank * BigInt(MAX_LENGTH + 1) + BigInt(itemCount);
  const text = prefix + bigintToBase85(payload);
  assertPrintableAscii(text);
  return text;
}

function deserialize(text) {
  if (!text.startsWith(prefix)) {
    throw new Error(`Expected ${prefix} prefix`);
  }

  const payload = base85ToBigint(text.slice(1));
  const itemCount = Number(payload % BigInt(MAX_LENGTH + 1));
  const rank = payload / BigInt(MAX_LENGTH + 1);

  if (itemCount < 0 || itemCount > MAX_LENGTH) {
    throw new Error("Invalid decoded item count");
  }

  const totalSlots = itemCount + MAX_VALUE - 1;
  const barCount = MAX_VALUE - 1;
  const possibleRanks = binom(totalSlots, barCount);
  if (rank >= possibleRanks) {
    throw new Error("Combinatorial rank is out of range");
  }

  const positions = unrankCombination(rank, totalSlots, barCount);
  const counts = [];
  let previousBar = -1;

  for (const bar of positions) {
    counts.push(bar - previousBar - 1);
    previousBar = bar;
  }
  counts.push(totalSlots - previousBar - 1);

  return expandCounts(counts);
}

module.exports = {
  prefix,
  serialize,
  deserialize,
};
