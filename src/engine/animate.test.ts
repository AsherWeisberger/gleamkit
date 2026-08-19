import { describe, expect, test } from "bun:test";
import { morphText, sharedPrefix, lineRevealMask, playheadAt } from "./animate";

test("shared prefix", () => {
  expect(sharedPrefix("abc", "abd")).toBe(2);
  expect(sharedPrefix("", "x")).toBe(0);
});

test("typewriter morph adds", () => {
  const mid = morphText("ab", "abcd", 0.5);
  expect(mid.text.startsWith("ab")).toBe(true);
  expect(mid.text.length).toBeGreaterThan(2);
  expect(morphText("ab", "abcd", 1).text).toBe("abcd");
});

test("typewriter morph deletes", () => {
  expect(morphText("abcd", "ab", 1).text).toBe("ab");
});

test("line reveal 0 and 1", () => {
  const z = lineRevealMask(4, 0);
  expect(z.every((n) => n === 0)).toBe(true);
  const one = lineRevealMask(4, 1);
  expect(one.every((n) => n === 1)).toBe(true);
});

test("playhead holds last", () => {
  const steps = [
    { id: "a", code: "a", focus: [], hold: 0.5 },
    { id: "b", code: "ab", focus: [], hold: 0.5 },
  ];
  const h = playheadAt(steps, "typewriter", 99, false);
  expect(h.step).toBe(1);
  expect(h.phase).toBe("hold");
});
