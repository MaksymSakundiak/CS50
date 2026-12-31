/*
 * WEEK TEMPLATE: tests for the exercises. They run when you press "Check my program" on exercises.html.
 * Copy along with the page. <body data-checks> in exercises.html turns them on.
 * An exercise without tests here just doesn't get a button.
 *
 * All the possibilities are described at the top of assets/ts/check.ts. The short version:
 *   stdin     what gets typed, one line per value       args    command-line arguments
 *   expect    the output, without the prompts           status  the exit status main should return
 *   call      C code that calls one of the student's functions and prints with say() (= printf)
 *   name      why this case is interesting
 */
import type { Checks } from "../assets/ts/check.js";

export const checks: Checks = {
  // Problem name
  e1: {
    cases: [
      { stdin: "8", expect: "8 is even" },
      { name: "a negative odd number", stdin: "-3", expect: "-3 is odd" },
      { name: "one function on its own", show: "twice(21)", call: 'say("%i", twice(21));', expect: "42" },
    ],
    functions: ["int twice(int n)"],
    rules: [{ name: "no loops", never: /\b(for|while|do)\b/ }],
    tools: "address",
  },
};
