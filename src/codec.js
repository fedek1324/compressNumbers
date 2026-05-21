"use strict";

const algorithms = require("./algorithms");
const { validateNumbers, sameMultiset } = require("./common");

function deserialize(text) {
  const prefix = text[0];
  const algorithm = Object.values(algorithms).find(
    (candidate) => candidate.prefix === prefix
  );
  if (!algorithm) {
    throw new Error(`Unknown serialized prefix: ${prefix}`);
  }
  return algorithm.deserialize(text);
}

function serialize(numbers) {
  validateNumbers(numbers);
  let best = null;

  for (const [name, algorithm] of Object.entries(algorithms)) {
    const compressed = algorithm.serialize(numbers);
    const decoded = algorithm.deserialize(compressed);
    if (!sameMultiset(numbers, decoded)) {
      throw new Error(`${name} failed round-trip validation`);
    }

    if (
      best === null ||
      compressed.length < best.compressed.length ||
      (compressed.length === best.compressed.length &&
        name === "combinatorial")
    ) {
      best = { name, compressed };
    }
  }

  return best.compressed;
}

module.exports = {
  algorithms,
  serialize,
  deserialize,
};
