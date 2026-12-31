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
};
