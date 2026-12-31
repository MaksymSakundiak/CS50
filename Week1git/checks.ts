/*
 * Tests for the Week 1 exercises (C). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { includes, type Case, type Checks, type Judge } from "../assets/ts/check.js";

/** E7: the sum has to appear twice, however it's labelled. */
const twice = (sum: string): Judge => ({
  want: `${sum} (from the loop)\n${sum} (from the formula)`,
  test: (lines) => {
    const found = (lines.join(" ").match(/\d+/g) ?? []).filter((n) => n === sum).length;
    if (found === 1) return "The right sum appears only once. Print the loop's result and the formula's result.";
    return found > 1 || "The right sum isn't in the output.";
  },
});

/** E9: the right numbers, in columns that line up. How wide the columns are doesn't matter. */
function table(n: number): Judge {
  const rows = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i + 1) * (j + 1)));
  return {
    want: rows.map((row) => row.map((v) => String(v).padStart(4)).join("")).join("\n"),
    test: (lines) => {
      if (!lines.length) return "Your program printed nothing.";
      if (lines.length !== n) return `The table should have ${n} rows. Yours has ${lines.length}.`;
      const cells = lines.map((l) => [...l.replace(/\t/g, "        ").matchAll(/\S+/g)]);
      const wrong = rows.findIndex((row, i) => row.join(" ") !== cells[i].map((c) => c[0]).join(" "));
      if (wrong !== -1) return `Row ${wrong + 1} has the wrong numbers.`;
      if (lines.some((l) => l.includes("\t"))) return true; // tabs line up by themselves
      const lined = (edge: (c: RegExpMatchArray) => number) => rows.every((_, j) => new Set(cells.map((row) => edge(row[j]))).size === 1);
      return lined((c) => c.index!) || lined((c) => c.index! + c[0].length) || "The numbers are right, but the columns don't line up.";
    },
  };
}

/** E10: the hollow square. The bonus checkerboard is fine too, on its own or after the square. */
function square(n: number): Judge {
  const draw = (filled: (i: number, j: number) => boolean) =>
    Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (filled(i, j) ? "#" : " ")).join("").trimEnd());
  const hollow = draw((i, j) => i === 0 || i === n - 1 || j === 0 || j === n - 1);
  const checkerboard = draw((i, j) => (i + j) % 2 === 0);
  return {
    want: hollow.join("\n"),
    test: (lines) => {
      const got = lines.join("\n");
      if ([hollow, checkerboard, [...hollow, ...checkerboard]].some((ok) => ok.join("\n") === got)) return true;
      if (!lines.length) return "Your program printed nothing.";
      return lines.length === n ? "The shape is different." : `The square should have ${n} rows. Yours has ${lines.length}.`;
    },
  };
}

/** E13: one call of nearly_equal. */
const nearly = (name: string, a: string, b: string, expect: boolean): Case => ({
  name,
  show: `nearly_equal(${a}, ${b})`,
  call: `say("%s", nearly_equal(${a}, ${b}) ? "true" : "false");`,
  expect: String(expect),
});

/** E15: the sequence and its length. */
function collatz(n: number): string {
  const seen = [n];
  while (n !== 1) seen.push((n = n % 2 ? 3 * n + 1 : n / 2));
  return `${seen.join(" -> ")}\n${seen.length - 1} steps`;
}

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
  // Letter grade
  e4: {
    cases: [
      { name: "too high, then valid", stdin: "105\n87", expect: "Grade: B" },
      { name: "too low, then too high, then valid", stdin: "-1\n101\n75", expect: "Grade: C" },
      { name: "the highest score", stdin: "100", expect: "Grade: A" },
      { name: "the lowest A", stdin: "90", expect: "Grade: A" },
      { name: "just missed an A", stdin: "89", expect: "Grade: B" },
      { name: "the lowest B", stdin: "80", expect: "Grade: B" },
      { name: "just missed a B", stdin: "79", expect: "Grade: C" },
      { name: "the lowest C", stdin: "70", expect: "Grade: C" },
      { name: "the lowest D", stdin: "60", expect: "Grade: D" },
      { name: "just missed a D", stdin: "59", expect: "Grade: F" },
      { name: "the lowest score", stdin: "0", expect: "Grade: F" },
    ],
  },
  // Leap year
  e5: {
    cases: [
      { name: "divisible by 4", stdin: "2024", expect: "2024 is a leap year" },
      { name: "not divisible by 4", stdin: "2023", expect: "2023 is not a leap year" },
      { name: "divisible by 100", stdin: "1900", expect: "1900 is not a leap year" },
      { name: "divisible by 400", stdin: "2000", expect: "2000 is a leap year" },
      { name: "divisible by 100 again", stdin: "2100", expect: "2100 is not a leap year" },
      { name: "divisible by 400 again", stdin: "2400", expect: "2400 is a leap year" },
    ],
  },
  // Countdown
  e6: {
    cases: [
      { stdin: "3", expect: "3\n2\n1\nLiftoff!" },
      { name: "the shortest countdown", stdin: "1", expect: "1\nLiftoff!" },
      { stdin: "10", expect: "10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nLiftoff!" },
      { name: "asks again until it's positive", stdin: "0\n-4\n2", expect: "2\n1\nLiftoff!" },
    ],
  },
  // Sum 1..n
  e7: {
    cases: [
      { stdin: "100", expect: twice("5050") },
      { stdin: "10", expect: twice("55") },
      { name: "the first sum that doesn't fit in an int", stdin: "65536", expect: twice("2147516416") },
      { stdin: "100000", expect: twice("5000050000") },
    ],
    tools: "overflow",
  },
  // get_positive_int
  e8: {
    cases: [
      { stdin: "0\n4\n-1\n5", expect: "Area: 20" },
      { stdin: "3\n7", expect: "Area: 21" },
      { name: "1 is allowed", stdin: "1\n1", expect: "Area: 1" },
      { name: "several bad tries", stdin: "-5\n0\n-1\n6\n2", expect: "Area: 12" },
      {
        name: "asks with the prompt it's given",
        show: 'get_positive_int("Number: ")',
        stdin: "-3\n0\n8",
        call: 'say("%i", get_positive_int("Number: "));',
        expect: {
          want: "Number: (three times)\n8",
          test: (lines, session) => {
            if (session.split("Number: ").length !== 4) return "It should print its own prompt before every try.";
            return lines.at(-1) === "8" || "It should return 8, the first number that's at least 1.";
          },
        },
      },
    ],
    functions: ["int get_positive_int(string prompt)"],
  },
  // Multiplication table
  e9: {
    cases: [
      { stdin: "4", expect: table(4) },
      { name: "the smallest table", stdin: "1", expect: table(1) },
      { name: "the largest table, with 3-digit numbers", stdin: "12", expect: table(12) },
      { name: "asks again outside 1 to 12", stdin: "0\n13\n3", expect: table(3) },
    ],
  },
  // Hollow square
  e10: {
    cases: [
      { stdin: "4", expect: square(4) },
      { name: "nothing inside yet", stdin: "2", expect: square(2) },
      { stdin: "3", expect: square(3) },
      { stdin: "7", expect: square(7) },
      { name: "asks again below 2", stdin: "1\n-2\n5", expect: square(5) },
    ],
  },
  // Digit sum & reverse
  e11: {
    cases: [
      { stdin: "1234", expect: "sum of digits: 10\nreversed: 4321" },
      { name: "zero has a digit too", stdin: "0", expect: "sum of digits: 0\nreversed: 0" },
      { name: "a single digit", stdin: "7", expect: "sum of digits: 7\nreversed: 7" },
      { name: "zeros at the end disappear", stdin: "1200", expect: "sum of digits: 3\nreversed: 21" },
      { name: "a zero in the middle", stdin: "9081", expect: "sum of digits: 18\nreversed: 1809" },
      { name: "asks again if it's negative", stdin: "-5\n42", expect: "sum of digits: 6\nreversed: 24" },
    ],
    rules: [{ name: "only arithmetic, no strings", never: /\b(get_string|string|char|sprintf|snprintf)\b/ }],
  },
  // Overflow hunter
  e12: {
    cases: [
      {
        show: "both limits",
        expect: {
          want: "…\n12! = 479001600\n13! does not fit in an int\n21! does not fit in a long",
          test: (lines) => {
            const text = lines.join("\n");
            if (/\b1932053504\b/.test(text)) return "13! is wrong: it had already overflowed when it was printed.";
            if (!/\b479001600\b/.test(text)) return "12! = 479001600 still fits in an int, so it should be printed.";
            if (!/^13! does not fit in an int\b/m.test(text)) return "The first factorial that doesn't fit in an int isn't reported correctly.";
            return /^21! does not fit in a long\b/m.test(text) || "The first factorial that doesn't fit in a long isn't reported correctly.";
          },
        },
      },
    ],
    tools: "overflow", // "before it happens": nothing may really overflow
  },
  // Float trap
  e13: {
    cases: [
      {
        show: "the output of main",
        expect: {
          want: "sum == 0.3 ? false\nsum = 0.30000000000000004441\n0.3 = 0.29999999999999998890\nnearly_equal(sum, 0.3) ? true",
          test: (lines) => {
            const text = lines.join("\n");
            if (!text.includes("0.30000000000000004441")) return "The sum isn't there with 20 decimals.";
            if (!text.includes("0.29999999999999998890")) return "0.3 isn't there with 20 decimals.";
            return /\b(true|yes|1)\b/.test(text) || "The result of nearly_equal should be true.";
          },
        },
      },
      nearly("the first one is larger", "0.1 + 0.2", "0.3", true),
      nearly("the second one is larger", "0.3", "0.1 + 0.2", true),
      nearly("exactly the same", "5", "5", true),
      nearly("a tiny difference", "1", "1.0000000001", true),
      nearly("just too different", "1", "1.00000001", false),
      nearly("much smaller", "1", "2", false),
      nearly("much larger", "2", "1", false),
      nearly("same distance from 0", "-2", "2", false),
    ],
    functions: ["bool nearly_equal(double a, double b)"],
  },
  // Temperature converter
  e14: {
    cases: [
      { name: "boiling", stdin: "100", expect: includes("Fahrenheit: 212.0") },
      { name: "freezing", stdin: "0", expect: includes("Fahrenheit: 32.0") },
      { name: "body temperature", stdin: "37", expect: includes("Fahrenheit: 98.6") },
      { name: "a decimal", stdin: "20.5", expect: includes("Fahrenheit: 68.9") },
      { name: "the same in both units", stdin: "-40", expect: includes("Fahrenheit: -40.0") },
    ],
  },
  // Collatz steps
  e15: {
    cases: [
      { stdin: "6", expect: collatz(6) },
      { name: "already there", stdin: "1", expect: collatz(1) },
      { name: "a power of two", stdin: "16", expect: collatz(16) },
      { stdin: "7", expect: collatz(7) },
      { name: "a long one: 111 steps", stdin: "27", expect: collatz(27) },
      { name: "asks again if it isn't positive", stdin: "0\n-6\n3", expect: collatz(3) },
    ],
  },
};
