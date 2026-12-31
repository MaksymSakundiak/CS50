/*
 * Tests for the Week 4 exercises (Memory). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Checks } from "../assets/ts/check.js";

export const checks: Checks = {
  // Remote control
  e1: {
    cases: [
      { stdin: "21", expect: "n is now 42" },
      { name: "zero", stdin: "0", expect: "n is now 0" },
      { name: "a negative number", stdin: "-7", expect: "n is now -14" },
      { name: "another variable", show: "int x = 50; double_it(&x);", call: "int x = 50; double_it(&x); say(\"%i\", x);", expect: "100" },
    ],
    functions: ["void double_it(int *n)"],
    tools: "address",
  },
};
