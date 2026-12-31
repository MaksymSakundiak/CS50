/*
 * Tests for the Week 2 exercises (Arrays). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Checks } from "../assets/ts/check.js";

export const checks: Checks = {
  // Bug hunt
  e1: {
    cases: [
      { stdin: "3", expect: "3\n2\n1" },
      { name: "the shortest countdown", stdin: "1", expect: "1" },
      { stdin: "5", expect: "5\n4\n3\n2\n1" },
    ],
  },
};
