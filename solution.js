"use strict";

const { MAX_VALUE, MAX_LENGTH } = require("./src/constants");
const { simpleSerialize, parseSimple } = require("./src/common");
const { algorithms, serialize, deserialize } = require("./src/codec");
const { runTests, printReport } = require("./src/report");

if (require.main === module) {
  const showAllAlgorithms = process.argv.includes("--all");
  printReport(runTests({ showAllAlgorithms }));
}

module.exports = {
  MAX_VALUE,
  MAX_LENGTH,
  algorithms,
  serialize,
  deserialize,
  simpleSerialize,
  parseSimple,
  runTests,
};
