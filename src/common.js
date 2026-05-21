"use strict";

const { MAX_VALUE, MAX_LENGTH } = require("./constants");

function validateNumbers(numbers) {
  if (!Array.isArray(numbers)) {
    throw new TypeError("Expected an array of integers");
  }
  if (numbers.length > MAX_LENGTH) {
    throw new RangeError(`Expected at most ${MAX_LENGTH} numbers`);
  }

  for (const value of numbers) {
    if (!Number.isInteger(value) || value < 1 || value > MAX_VALUE) {
      throw new RangeError(`Expected integers from 1 to ${MAX_VALUE}`);
    }
  }
}

function simpleSerialize(numbers) {
  validateNumbers(numbers);
  return numbers.join(",");
}

function parseSimple(input) {
  if (input.trim() === "") {
    return [];
  }
  const numbers = input.split(",").map((part) => Number(part));
  validateNumbers(numbers);
  return numbers;
}

function countValues(numbers) {
  validateNumbers(numbers);
  const counts = new Array(MAX_VALUE).fill(0);
  for (const value of numbers) {
    counts[value - 1]++;
  }
  return counts;
}

function expandCounts(counts) {
  const numbers = [];
  for (let index = 0; index < counts.length; index++) {
    for (let repeat = 0; repeat < counts[index]; repeat++) {
      numbers.push(index + 1);
    }
  }
  return numbers;
}

function sortedNumbers(numbers) {
  return [...numbers].sort((left, right) => left - right);
}

function sameMultiset(left, right) {
  if (left.length !== right.length) {
    return false;
  }

  const leftCounts = countValues(left);
  const rightCounts = countValues(right);
  return leftCounts.every((count, index) => count === rightCounts[index]);
}

module.exports = {
  validateNumbers,
  simpleSerialize,
  parseSimple,
  countValues,
  expandCounts,
  sortedNumbers,
  sameMultiset,
};
