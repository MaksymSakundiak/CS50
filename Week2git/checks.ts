/*
 * Tests for the Week 2 exercises (Arrays). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Case, type Checks } from "../assets/ts/check.js";

/** E3: one call of max or min. */
const extreme = (which: "max" | "min", name: string, numbers: number[]): Case => ({
  name,
  show: `${which}(${numbers.length}, {${numbers.join(", ")}})`,
  call: `int a[] = {${numbers.join(", ")}}; say("%i", ${which}(${numbers.length}, a));`,
  expect: String(Math[which](...numbers)),
});

export const checks: Checks = {
  // Bug hunt
  e1: {
    cases: [
      { stdin: "3", expect: "3\n2\n1" },
      { name: "the shortest countdown", stdin: "1", expect: "1" },
      { stdin: "5", expect: "5\n4\n3\n2\n1" },
    ],
  },
  // Backwards
  e2: {
    cases: [
      { stdin: "1\n2\n3\n4\n5", expect: "5 4 3 2 1" },
      { name: "in any order", stdin: "10\n-4\n0\n7\n3", expect: "3 7 0 -4 10" },
      { name: "all the same", stdin: "6\n6\n6\n6\n6", expect: "6 6 6 6 6" },
    ],
    tools: "address",
  },
  // Highest & lowest
  e3: {
    cases: [
      { show: "the output of main", expect: "Warmest: -2\nColdest: -11" },
      extreme("max", "only positive numbers", [3, 9, 4]),
      extreme("max", "the largest comes last", [-8, -6, -1]),
      extreme("max", "the largest comes first", [7, 2, 5]),
      extreme("max", "only one number", [-4]),
      extreme("min", "only positive numbers", [3, 9, 4]),
      extreme("min", "the smallest comes last", [6, 2, -30]),
      extreme("min", "the smallest comes first", [-7, 2, 5]),
      extreme("min", "only one number", [12]),
    ],
    functions: ["int max(int length, int array[])", "int min(int length, int array[])"],
    tools: "address",
  },
};
