/*
 * Tests for the Week 2 exercises (Arrays). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { says, type Case, type Checks } from "../assets/ts/check.js";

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
  // Above average
  e4: {
    cases: [
      { stdin: "4\n70\n80\n90\n100", expect: "Average: 85.0\nAbove average: 2" },
      { name: "only one score", stdin: "1\n50", expect: "Average: 50.0\nAbove average: 0" },
      { name: "nobody is above", stdin: "3\n5\n5\n5", expect: "Average: 5.0\nAbove average: 0" },
      { name: "the average isn't a whole number", stdin: "3\n1\n2\n2", expect: "Average: 1.7\nAbove average: 2" },
      { name: "asks again for at least 1", stdin: "0\n-2\n2\n10\n20", expect: "Average: 15.0\nAbove average: 1" },
    ],
    tools: "address",
  },
  // Secret numbers
  e5: {
    cases: [
      { stdin: "HI!", expect: "72 73 33\nSum: 178" },
      { name: "one letter", stdin: "a", expect: "97\nSum: 97" },
      { name: "a space has a code too", stdin: "C S", expect: "67 32 83\nSum: 182" },
    ],
    tools: "address",
  },
  // First & last
  e6: {
    cases: [
      { stdin: "Harvard", expect: "First: H\nLast: d" },
      { name: "one letter is both", stdin: "x", expect: "First: x\nLast: x" },
      { name: "two words", stdin: "hello world", expect: "First: h\nLast: d" },
      {
        name: "nothing typed",
        stdin: "",
        expect: {
          want: "(a short message)",
          test: (lines) => {
            if (!lines.length) return "Your program printed nothing. It should say that there's nothing to show.";
            return !lines.some((l) => /^(First|Last):/.test(l)) || "An empty string has no first or last character.";
          },
        },
      },
    ],
    tools: "address",
  },
  // Mirror
  e7: {
    cases: [
      { stdin: "stressed", expect: "desserts" },
      { name: "one letter", stdin: "a", expect: "a" },
      { name: "two words", stdin: "ab cd!", expect: "!dc ba" },
      { name: "nothing typed", stdin: "", expect: "" },
    ],
    tools: "address",
  },
  // Longest word
  e8: {
    cases: [
      { stdin: "C\narray\nstring\nmemory", expect: "Longest: string (6)" },
      { name: "a tie: the first one wins", stdin: "one\ntwo\nsix\nten", expect: "Longest: one (3)" },
      { name: "the longest comes first", stdin: "pointer\nint\nchar\nbool", expect: "Longest: pointer (7)" },
      { name: "the longest comes last", stdin: "a\nbb\nccc\ndddd", expect: "Longest: dddd (4)" },
    ],
    tools: "address",
  },
  // Vowel counter
  e9: {
    cases: [
      { stdin: "An Apple A Day", expect: "5 vowels" },
      { name: "capital letters", stdin: "AEIOU aeiou", expect: "10 vowels" },
      { name: "no vowels at all", stdin: "rhythm", expect: "0 vowels" },
      { name: "nothing typed", stdin: "", expect: "0 vowels" },
      {
        name: "all ten vowels",
        show: 'is_vowel(c) for each c in "aeiouAEIOU"',
        call: 'for (const char *c = "aeiouAEIOU"; *c; c++) say("%s ", is_vowel(*c) ? "yes" : "no");',
        expect: "yes yes yes yes yes yes yes yes yes yes",
      },
      {
        name: "anything else",
        show: 'is_vowel(c) for each c in "byZ 1!"',
        call: 'for (const char *c = "byZ 1!"; *c; c++) say("%s ", is_vowel(*c) ? "yes" : "no");',
        expect: "no no no no no no",
      },
    ],
    functions: ["bool is_vowel(char c)"],
    tools: "address",
  },
  // Palindrome
  e10: {
    cases: [
      { stdin: "Level", expect: "yes" },
      { stdin: "hello", expect: "no" },
      { name: "an even number of letters", stdin: "abba", expect: "yes" },
      { name: "the first and last letters match, the middle doesn't", stdin: "abca", expect: "no" },
      { name: "only the first letters differ", stdin: "xevel", expect: "no" },
      { name: "one letter", stdin: "a", expect: "yes" },
      { name: "two different letters", stdin: "ab", expect: "no" },
      { name: "mixed capitals", stdin: "RaCeCaR", expect: "yes" },
    ],
    tools: "address",
  },
  // Sponge case
  e11: {
    cases: [
      { stdin: "arrays are easy", expect: "aRrAyS aRe EaSy" },
      { name: "it starts in capitals", stdin: "HELLO", expect: "hElLo" },
      { name: "punctuation doesn't take a turn", stdin: "hi, there!", expect: "hI, tHeRe!" },
      { name: "digits don't take a turn", stdin: "a1b2c3", expect: "a1B2c3" },
    ],
    tools: "address",
  },
  // Initials
  e12: {
    cases: [
      { name: "spaces at the start and in the middle", stdin: "  ada  king lovelace", expect: "AKL" },
      { stdin: "David Malan", expect: "DM" },
      { name: "spaces at the end", stdin: "grace hopper  ", expect: "GH" },
      { name: "only one name", stdin: "cher", expect: "C" },
      { name: "capitals inside a name don't count", stdin: "ALAN mathison TURING", expect: "AMT" },
    ],
    tools: "address",
  },
  // Add them up
  e13: {
    cases: [
      { args: ["10", "20", "12"], expect: "42", status: 0 },
      { name: "one number", args: ["5"], expect: "5", status: 0 },
      { name: "negative numbers", args: ["-3", "3", "-10"], expect: "-10", status: 0 },
      { name: "no numbers: usage message, and return 1", args: [], expect: says(/usage/i, "Usage: ./sum number ..."), status: 1 },
    ],
    tools: "address",
  },
  // Command-line calculator
  e14: {
    cases: [
      { args: ["7", "x", "6"], expect: "42", status: 0 },
      { args: ["2", "+", "3"], expect: "5", status: 0 },
      { args: ["2", "-", "5"], expect: "-3", status: 0 },
      { name: "integer division", args: ["7", "/", "2"], expect: "3", status: 0 },
      { name: "0 may be divided", args: ["0", "/", "5"], expect: "0", status: 0 },
      { name: "too few arguments: return 1", args: ["1", "+"], expect: says(), status: 1 },
      { name: "too many arguments: return 1", args: ["1", "+", "2", "3"], expect: says(), status: 1 },
      { name: "unknown operator: return 2", args: ["1", "%", "2"], expect: says(), status: 2 },
      { name: "an operator has one character: return 2", args: ["1", "++", "2"], expect: says(), status: 2 },
      { name: "division by zero: return 3", args: ["1", "/", "0"], expect: says(), status: 3 },
    ],
    tools: "address",
  },
  // Run-length encoding
  e15: {
    cases: [
      { stdin: "aaabccdddd", expect: "a3bc2d4" },
      { name: "no runs", stdin: "abc", expect: "abc" },
      { name: "a run of 12", stdin: "aaaaaaaaaaaa", expect: "a12" },
      { name: "the same letter twice, but apart", stdin: "aabbaa", expect: "a2b2a2" },
      { name: "one letter", stdin: "a", expect: "a" },
      { name: "a run of one at the end", stdin: "xxy", expect: "x2y" },
    ],
    tools: "address",
  },
};
