/*
 * Tests for the Week 3 exercises (Algorithms). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Case, type Checks } from "../assets/ts/check.js";

/** E3: one call of last_index. */
const lastIndex = (name: string, numbers: number[], target: number): Case => ({
  name,
  show: `last_index(${numbers.length}, {${numbers.join(", ")}}, ${target})`,
  call: `int a[] = {${numbers.join(", ")}}; say("%i", last_index(${numbers.length}, a, ${target}));`,
  expect: String(numbers.lastIndexOf(target)),
});

/** E4: one call of is_sorted. */
const isSorted = (name: string, numbers: number[]): Case => ({
  name,
  show: `is_sorted(${numbers.length}, {${numbers.join(", ")}})`,
  call: `int a[] = {${numbers.join(", ")}}; say("%s", is_sorted(${numbers.length}, a) ? "true" : "false");`,
  expect: String(numbers.every((n, i) => i === 0 || numbers[i - 1] <= n)),
});

/** E5: the values and the number of halvings. */
function halving(n: number): string {
  const seen = [n];
  while (n > 1) seen.push((n = Math.floor(n / 2)));
  return `${seen.join(" ")}\nHalvings: ${seen.length - 1}`;
}

/** E6: the same four products with other prices. */
const prices = (name: string, values: number[], expect: string): Case => ({
  name,
  show: `Notebook ${values[0]}, Pencil ${values[1]}, Backpack ${values[2]}, Eraser ${values[3]}`,
  values,
  expect: `Cheapest: ${expect} cents)`,
});

/** E9: one call of insertion_sort. Every pair in the wrong order costs exactly one shift. */
function insertion(name: string, numbers: number[]): Case {
  const shifts = numbers.reduce((sum, a, i) => sum + numbers.slice(i + 1).filter((b) => b < a).length, 0);
  return {
    name,
    show: `insertion_sort(${numbers.length}, {${numbers.join(", ")}})`,
    call: `int a[] = {${numbers.join(", ")}}; int s = insertion_sort(${numbers.length}, a); for (int i = 0; i < ${numbers.length}; i++) say("%i ", a[i]); say("\\nShifts: %i", s);`,
    expect: `${[...numbers].sort((a, b) => a - b).join(" ")}\nShifts: ${shifts}`,
  };
}

/** E10: the same four players with other scores. */
const scores = (name: string, values: number[], expect: string): Case => ({
  name,
  show: `Zoe ${values[0]}, Leo ${values[1]}, Mia ${values[2]}, Ben ${values[3]}`,
  values,
  expect,
});

/** E12: other numbers in a and b. */
const zip = (name: string, a: number[], b: number[]): Case => ({
  name,
  show: `a = {${a.join(", ")}}, b = {${b.join(", ")}}`,
  values: [...a, ...b],
  expect: [...a, ...b].sort((x, y) => x - y).join(" "),
});

/** E15: one call of count. */
const inversions = (name: string, numbers: number[]): Case => ({
  name,
  show: `{${numbers.join(", ")}}`,
  call: `int a[] = {${numbers.join(", ")}}; int h[${numbers.length}]; say("%li", count(a, h, 0, ${numbers.length - 1}));`,
  expect: String(numbers.reduce((sum, a, i) => sum + numbers.slice(i + 1).filter((b) => b < a).length, 0)),
});

export const checks: Checks = {
  // Bug hunt
  e1: {
    cases: [
      { name: "the last one", stdin: "9", expect: "Found at index 4" },
      { name: "the first one", stdin: "1", expect: "Found at index 0" },
      { stdin: "3", expect: "Found at index 1" },
      { name: "the middle", stdin: "5", expect: "Found at index 2" },
      { stdin: "7", expect: "Found at index 3" },
      { name: "missing, in between", stdin: "4", expect: "Not found" },
      { name: "missing, too small", stdin: "0", expect: "Not found" },
      { name: "missing, too large", stdin: "10", expect: "Not found" },
    ],
    tools: "address",
  },
  // Count the steps
  e2: {
    cases: [
      { stdin: "10", expect: "Found after 3 steps" },
      {
        name: "the best case",
        stdin: "20",
        expect: { want: "Found after 1 steps", test: (lines) => /^Found after 1 steps?$/.test(lines.join("\n")) || "It should find 20 with its first look." },
      },
      { name: "the last one", stdin: "50", expect: "Found after 7 steps" },
      { stdin: "100", expect: "Found after 5 steps" },
      { name: "missing: the worst case", stdin: "8", expect: "Not found after 7 steps" },
    ],
    tools: "address",
  },
  // Last seen
  e3: {
    cases: [
      { show: "the output of main", expect: "5 was last seen at index 6\n7 was last seen at index 3\n8 was last seen at index -1" },
      lastIndex("only at the start", [1, 2, 3], 1),
      lastIndex("at the very end", [1, 2, 3], 3),
      lastIndex("everywhere", [2, 2, 2, 2], 2),
      lastIndex("one element", [4], 4),
      lastIndex("one element, and it's another one", [4], 5),
    ],
    functions: ["int last_index(int length, int array[], int target)"],
    tools: "address",
  },
  // In order?
  e4: {
    cases: [
      { show: "the output of main", expect: "1 2 2 9 -> sorted\n1 3 2 4 -> not sorted\n7 -> sorted" },
      isSorted("all equal", [3, 3, 3]),
      isSorted("only the last pair is wrong", [1, 2, 3, 0]),
      isSorted("only the first pair is wrong", [5, 1, 6, 7]),
      isSorted("negative numbers", [-3, -2, -1]),
      isSorted("two numbers, wrong order", [2, 1]),
    ],
    functions: ["bool is_sorted(int length, int array[])"],
    tools: "address",
  },
  // Halving
  e5: {
    cases: [
      { stdin: "20", expect: halving(20) },
      { name: "nothing to halve", stdin: "1", expect: halving(1) },
      { name: "a power of two", stdin: "64", expect: halving(64) },
      { stdin: "1000", expect: halving(1000) },
      { name: "a thousand times larger, only 10 more", stdin: "1000000", expect: halving(1000000) },
    ],
  },
  // Cheapest
  e6: {
    cases: [
      { show: "Notebook 249, Pencil 95, Backpack 3499, Eraser 120", expect: "Cheapest: Pencil (95 cents)" },
      prices("the first one is cheapest", [49, 95, 3499, 120], "Notebook (49"),
      prices("the last one is cheapest", [249, 95, 3499, 20], "Eraser (20"),
      prices("the backpack is on sale", [249, 95, 90, 120], "Backpack (90"),
    ],
    vary: { find: [/\b(249)\b/, /\b(95)\b/, /\b(3499)\b/, /\b(120)\b/], original: [249, 95, 3499, 120] },
    tools: "address",
  },
  // Largest first
  e7: {
    cases: [
      { show: "{4, 1, 5, 9}", expect: "9 1 5 4\n9 5 1 4\n9 5 4 1" },
      { name: "other numbers", show: "{2, 4, 1, 3}", values: [2, 4, 1, 3], expect: "4 2 1 3\n4 3 1 2\n4 3 2 1" },
      { name: "negative numbers", show: "{-5, 0, -9, -1}", values: [-5, 0, -9, -1], expect: "0 -5 -9 -1\n0 -1 -9 -5\n0 -1 -5 -9" },
    ],
    vary: { find: [/\bnumbers\s*\[\s*\d*\s*\]\s*=\s*(\{[^{}]*\})/], original: [4, 1, 5, 9] },
    tools: "address",
  },
  // Bubble report
  e8: {
    cases: [
      { show: "{2, 1, 5, 3, 4}", expect: "1 2 3 4 5\nPasses: 2\nSwaps: 3" },
      { name: "already sorted: one pass is enough", show: "{1, 2, 3, 4, 5}", values: [1, 2, 3, 4, 5], expect: "1 2 3 4 5\nPasses: 1\nSwaps: 0" },
      {
        name: "reversed: the worst case",
        show: "{5, 4, 3, 2, 1}",
        values: [5, 4, 3, 2, 1],
        expect: {
          want: "1 2 3 4 5\nPasses: 5\nSwaps: 10",
          // 4 passes if the outer loop stops because everything must be in place by then
          test: (lines) => /^1 2 3 4 5\nPasses: [45]\nSwaps: 10$/.test(lines.join("\n")) || "The output is different.",
        },
      },
      { name: "equal numbers don't need a swap", show: "{3, 3, 1, 2, 2}", values: [3, 3, 1, 2, 2], expect: "1 2 2 3 3\nPasses: 3\nSwaps: 6" },
    ],
    vary: { find: [/\bnumbers\s*\[\s*\d*\s*\]\s*=\s*(\{[^{}]*\})/], original: [2, 1, 5, 3, 4] },
    tools: "address",
  },
  // In place
  e9: {
    cases: [
      { show: "the output of main", expect: "1 2 3 5 8\nShifts: 6\n1 2 3 4 5\nShifts: 0" },
      insertion("reversed: the worst case", [5, 4, 3, 2, 1]),
      insertion("the smallest comes last", [2, 3, 4, 1]),
      insertion("equal numbers stay where they are", [2, 2, 1, 1]),
      insertion("negative numbers", [0, -5, 3, -9]),
      insertion("one number", [7]),
    ],
    functions: ["int insertion_sort(int length, int array[])"],
    tools: "address",
  },
  // Leaderboard
  e10: {
    cases: [
      { show: "Zoe 80, Leo 60, Mia 95, Ben 80", expect: "1. Mia 95\n2. Ben 80\n3. Zoe 80\n4. Leo 60" },
      scores("everyone has the same score", [50, 50, 50, 50], "1. Ben 50\n2. Leo 50\n3. Mia 50\n4. Zoe 50"),
      scores("the wrong way round", [10, 20, 30, 40], "1. Ben 40\n2. Mia 30\n3. Leo 20\n4. Zoe 10"),
      scores("a tie at the top", [90, 90, 10, 20], "1. Leo 90\n2. Zoe 90\n3. Ben 20\n4. Mia 10"),
    ],
    vary: { find: [/"Zoe"\s*,\s*(\d+)/, /"Leo"\s*,\s*(\d+)/, /"Mia"\s*,\s*(\d+)/, /"Ben"\s*,\s*(\d+)/], original: [80, 60, 95, 80] },
    tools: "address",
  },
  // Digit sum
  e11: {
    cases: [
      { stdin: "1234", expect: "Digit sum: 10" },
      { name: "one digit", stdin: "7", expect: "Digit sum: 7" },
      { name: "zero", stdin: "0", expect: "Digit sum: 0" },
      { name: "zeros inside", stdin: "50005", expect: "Digit sum: 10" },
      { name: "nine digits", stdin: "999999999", expect: "Digit sum: 81" },
    ],
    rules: [{ name: "no loops", never: /\b(for|while|do|goto)\b/ }],
    tools: "address",
  },
  // Zip it up
  e12: {
    cases: [
      { show: "a = {2, 3, 9}, b = {1, 4, 5, 7, 11}", expect: "1 2 3 4 5 7 9 11" },
      zip("a runs out first", [1, 2, 3], [4, 5, 6, 7, 8]),
      zip("b runs out first", [6, 7, 8], [1, 2, 3, 4, 5]),
      zip("the same numbers in both", [1, 4, 4], [1, 1, 4, 4, 9]),
      zip("negative numbers", [-9, 0, 9], [-10, -5, 0, 5, 10]),
    ],
    vary: { find: [/\bint\s+a\s*\[\s*\d*\s*\]\s*=\s*(\{[^{}]*\})/, /\bint\s+b\s*\[\s*\d*\s*\]\s*=\s*(\{[^{}]*\})/], original: [2, 3, 9, 1, 4, 5, 7, 11] },
    tools: "address",
  },
  // First of many
  e13: {
    cases: [
      { name: "four times in the array", stdin: "4", expect: "First index: 2" },
      { name: "the very first", stdin: "1", expect: "First index: 0" },
      { name: "the very last", stdin: "9", expect: "First index: 7" },
      { stdin: "7", expect: "First index: 6" },
      { name: "missing, in between", stdin: "5", expect: "First index: -1" },
      { name: "missing, too large", stdin: "10", expect: "First index: -1" },
      {
        name: "only O(log n) is fast enough",
        show: "20,000 searches in a million equal numbers",
        call: "static int a[1000000]; for (int i = 0; i < 1000000; i++) a[i] = 4; long sum = 0; for (int i = 0; i < 20000; i++) sum += first_index(1000000, a, 4); say(\"%li\", sum);",
        expect: "0",
        slow: "It takes too long. Does it walk through the equal numbers one by one? That's O(n).",
      },
    ],
    functions: ["int first_index(int length, int array[], int target)"],
    tools: "address",
  },
  // Sorted letters
  e14: {
    cases: [
      { stdin: "listen", expect: "eilnst" },
      { name: "an anagram of listen", stdin: "silent", expect: "eilnst" },
      { name: "letters that repeat", stdin: "banana", expect: "aaabnn" },
      { name: "the first and the last letter", stdin: "zebra", expect: "aberz" },
      { name: "one letter", stdin: "q", expect: "q" },
    ],
    tools: "address",
  },
  // How unsorted?
  e15: {
    cases: [
      { show: "the output of main", expect: "Inversions: 8" },
      inversions("two", [3, 1, 2]),
      inversions("sorted", [1, 2, 3, 4, 5]),
      inversions("reversed: every pair", [5, 4, 3, 2, 1]),
      inversions("equal numbers aren't inversions", [2, 2, 1, 1, 2]),
      inversions("one number", [6]),
      {
        name: "only O(n log n) is fast enough",
        show: "100,000 numbers, reversed",
        call: "static int a[100000], h[100000]; for (int i = 0; i < 100000; i++) a[i] = 100000 - i; say(\"%li\", count(a, h, 0, 99999));",
        expect: "4999950000",
        slow: "It takes too long. Does it compare every pair? That's O(n²).",
      },
    ],
    functions: ["long count(int numbers[], int helper[], int left, int right)"],
    tools: "address",
  },
};
