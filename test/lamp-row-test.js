import assert from "node:assert";
import {it} from "vitest";
import {interpolateNumber, interpolateRgb, quantize} from "d3-interpolate";
import {assertInDelta} from "./asserts.js";

// Six lamps divide the rail from 8 to 92 into five equal gaps of 16.8,
// so the last lamp sits exactly on the right-end mark. quantize samples at
// i / (n - 1); sampling at i / n would stop short at 78 instead.
const positions = [8, 24.8, 41.6, 58.4, 75.2, 92];
const colors = [
  "rgb(18, 36, 72)",
  "rgb(62, 48, 64)",
  "rgb(107, 60, 56)",
  "rgb(151, 72, 48)",
  "rgb(196, 84, 40)",
  "rgb(240, 96, 32)"
];

it("quantize(interpolateNumber(8, 92), 6) spaces the six lamps 16.8 apart and ends at 92", () => {
  const row = quantize(interpolateNumber(8, 92), 6);
  assertInDelta(row, positions);
  assert.strictEqual(row.length, 6);
  assert.strictEqual(row[0], 8);
  assert.strictEqual(row[5], 92);
  for (let i = 1; i < row.length; ++i) assertInDelta(row[i] - row[i - 1], 16.8);
  assertInDelta(row[5] - row[0], 84);
});

it("quantize(interpolateRgb(...), 6) walks the lamps from 18/36/72 to 240/96/32", () => {
  const row = quantize(interpolateRgb("rgb(18, 36, 72)", "rgb(240, 96, 32)"), 6);
  assert.deepStrictEqual(row, colors);
});

it("the row that stops at 78 is not the row on the rail", () => {
  // Sampling t = i / n with the same endpoints is the only way to get this row.
  const shortPositions = [0, 1, 2, 3, 4, 5].map(i => interpolateNumber(8, 92)(i / 6));
  const shortColors = [0, 1, 2, 3, 4, 5].map(i =>
    interpolateRgb("rgb(18, 36, 72)", "rgb(240, 96, 32)")(i / 6)
  );
  assertInDelta(shortPositions, [8, 22, 36, 50, 64, 78]);
  assert.strictEqual(shortColors[5], "rgb(203, 86, 39)");

  const row = quantize(interpolateNumber(8, 92), 6);
  const rowColors = quantize(interpolateRgb("rgb(18, 36, 72)", "rgb(240, 96, 32)"), 6);
  assert.ok(!row.includes(78));
  assert.ok(!rowColors.includes("rgb(203, 86, 39)"));
  assert.strictEqual(row[5], 92);
  assert.strictEqual(rowColors[5], "rgb(240, 96, 32)");
});
