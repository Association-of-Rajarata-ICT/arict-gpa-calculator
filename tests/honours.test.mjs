import { test } from "node:test";
import assert from "node:assert/strict";
import { pickBest } from "../src/lib/honours.js";

const cand = (id, credits, grade) => ({ id, code: id, credits, grade });
const ids = (r) => r.selected.map((c) => c.id).sort();

test("picks the most points at exactly the target", () => {
  const r = pickBest([cand("A", 4, "A"), cand("B", 2, "B"), cand("C", 2, "E"), cand("D", 3, "A"), cand("E", 3, "C")], 6);
  assert.deepEqual(ids(r), ["A", "B"]);
  assert.equal(r.credits, 6);
  assert.equal(r.points, 22);
});

test("falls back to smallest total above target", () => {
  const r = pickBest([cand("A", 4, "A"), cand("B", 4, "B"), cand("C", 4, "C")], 6);
  assert.equal(r.credits, 8);
  assert.deepEqual(ids(r), ["A", "B"]);
});

test("uses everything when under 65", () => {
  const r = pickBest([cand("A", 4, "A"), cand("B", 4, "B")]);
  assert.deepEqual(ids(r), ["A", "B"]);
  assert.equal(r.credits, 8);
});

test("prefers fewer D credits on equal points", () => {
  const r = pickBest([cand("X", 4, "C"), cand("Y", 2, "B"), cand("Z", 2, "D")], 4);
  assert.deepEqual(ids(r), ["X"]);
});

test("drops an E when 65 is reachable without it", () => {
  const list = Array.from({ length: 15 }, (_, i) => cand(`F${String(i).padStart(2, "0")}`, 4, "B"));
  list.push(cand("T3", 3, "B"), cand("T2", 2, "B"), cand("E2", 2, "E"));
  const r = pickBest(list);
  assert.equal(r.credits, 65);
  assert.ok(!ids(r).includes("E2"));
});
