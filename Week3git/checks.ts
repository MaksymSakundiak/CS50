/*
 * Tests for the Week 3 exercises (Algorithms). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Checks } from "../assets/ts/check.js";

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
};
