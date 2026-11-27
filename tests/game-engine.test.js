const test = require("node:test");
const assert = require("node:assert/strict");
const game = require("../game-engine.js");

test("creates a sequence with the requested length and valid tile indexes", () => {
  const sequence = game.createSequence(8, 9, () => 0.5);
  assert.equal(sequence.length, 8);
  assert.ok(sequence.every((tile) => Number.isInteger(tile) && tile >= 0 && tile < 9));
});

test("supports deterministic sequence generation", () => {
  const values = [0, 0.2, 0.99];
  const sequence = game.createSequence(3, 9, () => values.shift());
  assert.deepEqual(sequence, [0, 1, 8]);
});

test("rejects invalid sequence sizes", () => {
  assert.throws(() => game.createSequence(0), TypeError);
  assert.throws(() => game.createSequence(2, 0), TypeError);
});

test("compares complete sequences without accepting partial matches", () => {
  assert.equal(game.matchesSequence([1, 2, 3], [1, 2, 3]), true);
  assert.equal(game.matchesSequence([1, 2, 3], [1, 3, 2]), false);
  assert.equal(game.matchesSequence([1, 2], [1, 2, 3]), false);
});

test("checks the expected tile at the current step", () => {
  assert.equal(game.isExpectedTile([4, 2, 7], 1, 2), true);
  assert.equal(game.isExpectedTile([4, 2, 7], 1, 7), false);
  assert.equal(game.isExpectedTile([4, 2, 7], 3, 7), false);
});

test("awards more points for harder rounds", () => {
  assert.equal(game.scoreForRound(1, 3), 40);
  assert.equal(game.scoreForRound(5, 7), 120);
  assert.throws(() => game.scoreForRound(0, 3), TypeError);
});
