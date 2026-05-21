"use strict";

const BINOM_CACHE = new Map();

function binom(n, k) {
  if (k < 0 || k > n) {
    return 0n;
  }
  const effectiveK = Math.min(k, n - k);
  const key = `${n},${effectiveK}`;
  const cached = BINOM_CACHE.get(key);
  if (cached !== undefined) {
    return cached;
  }

  let result = 1n;
  for (let index = 1; index <= effectiveK; index++) {
    result = (result * BigInt(n - effectiveK + index)) / BigInt(index);
  }

  BINOM_CACHE.set(key, result);
  return result;
}

function rankCombination(positions, totalSlots, chosenCount) {
  let rank = 0n;
  let previous = -1;

  for (let choice = 0; choice < chosenCount; choice++) {
    const current = positions[choice];
    for (let candidate = previous + 1; candidate < current; candidate++) {
      rank += binom(totalSlots - candidate - 1, chosenCount - choice - 1);
    }
    previous = current;
  }

  return rank;
}

function unrankCombination(rank, totalSlots, chosenCount) {
  const positions = [];
  let previous = -1;
  let rest = rank;

  for (let choice = 0; choice < chosenCount; choice++) {
    for (let candidate = previous + 1; candidate < totalSlots; candidate++) {
      const skipped = binom(
        totalSlots - candidate - 1,
        chosenCount - choice - 1
      );

      if (rest < skipped) {
        positions.push(candidate);
        previous = candidate;
        break;
      }

      rest -= skipped;
    }
  }

  if (positions.length !== chosenCount || rest !== 0n) {
    throw new Error("Invalid combinatorial rank");
  }

  return positions;
}

module.exports = {
  binom,
  rankCombination,
  unrankCombination,
};
