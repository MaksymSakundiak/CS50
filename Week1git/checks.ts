/*
 * Tests for the Week 1 exercises (C). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Checks } from "../assets/ts/check.js";

export const checks: Checks = {
  // Hello, me
  e1: {
    cases: [
      { stdin: "David\n20", expect: "Hi David! In 10 years you'll be 30." },
      { name: "a name with a space", stdin: "Ada Lovelace\n7", expect: "Hi Ada Lovelace! In 10 years you'll be 17." },
      { name: "a newborn", stdin: "Bo\n0", expect: "Hi Bo! In 10 years you'll be 10." },
    ],
  },
  // Escape artist
  e2: {
    cases: [
      { show: "the four lines", expect: 'She said, "C is fun!"\nPath: C:\\Users\\cs50\nName\tScore\nAda\t100%' },
    ],
  },
  // Even or odd
  e3: {
    cases: [
      { stdin: "8", expect: "8 is even" },
      { stdin: "7", expect: "7 is odd" },
      { name: "a negative odd number", stdin: "-3", expect: "-3 is odd" },
      { name: "a negative even number", stdin: "-4", expect: "-4 is even" },
      { name: "zero is even", stdin: "0", expect: "0 is even" },
    ],
  },
};
