/*
 * Tests for the Week 4 exercises (Memory). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Case, type Checks } from "../assets/ts/check.js";

/** E2: rotate other values. */
const rotate = (name: string, a: number, b: number, c: number): Case => ({
  name,
  show: `rotate ${a} ${b} ${c}`,
  call: `int a = ${a}, b = ${b}, c = ${c}; rotate(&a, &b, &c); say("%i %i %i", a, b, c);`,
  expect: `${c} ${a} ${b}`,
});

/** E3: a number and its hexadecimal form. */
const hex = (n: number, name?: string): Case => ({ name, stdin: String(n), expect: `0x${n.toString(16)}` });

/** E7: one call of min_max. */
const minMax = (name: string, numbers: number[]): Case => ({
  name,
  show: `{${numbers.join(", ")}}`,
  call: `int a[] = {${numbers.join(", ")}}; int min = 12345, max = 12345; min_max(a, ${numbers.length}, &min, &max); say("min: %i\\nmax: %i", min, max);`,
  expect: `min: ${Math.min(...numbers)}\nmax: ${Math.max(...numbers)}`,
});

/** E8: the first n square numbers. */
const squares = (n: number): string => Array.from({ length: n }, (_, i) => (i + 1) ** 2).join(" ");

/** E12: types the numbers and then 0. The capacity doubles from 1. */
function grow(name: string, numbers: number[]): Case {
  let room = 1;
  while (room < numbers.length) room *= 2;
  return { name, stdin: [...numbers, 0].join("\n"), expect: `${numbers.length} numbers, room for ${room}\n${[...numbers].reverse().join(" ")}` };
}

/** E14: the same file with another text in it. */
function dump(text: string): string {
  const rows: string[] = [];
  for (let at = 0; at < text.length; at += 8) {
    const row = text.slice(at, at + 8);
    const bytes = [...row].map((c) => `${c.charCodeAt(0).toString(16).padStart(2, "0")} `).join("");
    rows.push(`${at.toString(16).padStart(4, "0")}  ${bytes.padEnd(24)} ${row.replace(/[^ -~]/g, ".")}`);
  }
  return rows.join("\n");
}
const dumpCase = (name: string, text: string): Case => ({ name, show: `a file of ${text.length} ${text.length === 1 ? "byte" : "bytes"}`, text, expect: dump(text) });

/** E15: the letter, XORed byte by byte with the key, and decrypted again. */
function secret(key: string): string {
  const letter = "Meet me at noon.\n";
  const bytes = [...letter].map((c, i) => (c.charCodeAt(0) ^ key.charCodeAt(i % key.length)).toString(16).padStart(2, "0"));
  return `${bytes.join(" ")}\n${letter}`;
}
const scramble = (name: string, from: string, to: string): Case => ({
  name,
  show: `scramble("${from}", "${to}", "k")`,
  call: `say("%s", scramble("${from}", "${to}", "k") ? "true" : "false");`,
  expect: "false",
});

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
  // Rotate three
  e2: {
    cases: [
      { show: "the output of main", expect: "Before: 1 2 3\nAfter:  3 1 2" },
      rotate("other numbers", 10, 20, 30),
      rotate("negative numbers and zero", -5, 0, 8),
      rotate("two are the same", 4, 4, 9),
    ],
    functions: ["void rotate(int *a, int *b, int *c)"],
    tools: "address",
  },
  // To hexadecimal
  e3: {
    cases: [
      hex(1000),
      hex(0, "zero needs a digit too"),
      hex(9),
      hex(10, "the first letter"),
      hex(16, "the first number with two digits"),
      hex(255),
      hex(2147483646, "the largest number get_int accepts"),
      { name: "asks again if it's negative", stdin: "-5\n26", expect: "0x1a" },
    ],
    rules: [{ name: "no %x", never: /%[#0-9]*l*[xXp]/, strings: true }],
    tools: "address",
  },
  // Count with a pointer
  e4: {
    cases: [
      { stdin: "hello", expect: "Length: 5" },
      { name: "one letter", stdin: "a", expect: "Length: 1" },
      { name: "nothing typed", stdin: "", expect: "Length: 0" },
      { name: "spaces count", stdin: "a b c", expect: "Length: 5" },
    ],
    rules: [
      { name: "no square brackets", never: /[[\]]/ },
      { name: "no string.h", never: /#\s*include\s*<string\.h>|\bstrlen\b/ },
    ],
    tools: "address",
  },
  // Backwards
  e5: {
    cases: [
      { name: "an even number of letters", stdin: "stressed", expect: "desserts" },
      { name: "an odd number of letters", stdin: "drawer", expect: "reward" },
      { name: "two letters", stdin: "ab", expect: "ba" },
      { name: "one letter", stdin: "a", expect: "a" },
      { name: "two words", stdin: "ab cd!", expect: "!dc ba" },
      { name: "nothing typed", stdin: "", expect: "" },
    ],
    rules: [{ name: "no second array", never: /\b(malloc|calloc|strdup|strcpy)\b|\bchar\s+\w+\s*\[/ }],
    tools: "address",
  },
  // Same or not?
  e6: {
    cases: [
      { name: "t goes on longer", stdin: "car\ncart", expect: "Different" },
      { name: "s goes on longer", stdin: "cart\ncar", expect: "Different" },
      { stdin: "hello\nhello", expect: "Same" },
      { name: "only the last letter differs", stdin: "hello\nhellx", expect: "Different" },
      { name: "only the first letter differs", stdin: "cat\nbat", expect: "Different" },
      { name: "a capital letter is a different char", stdin: "Hi\nhi", expect: "Different" },
      { name: "two empty strings", stdin: "\n", expect: "Same" },
      { name: "one empty string", stdin: "\na", expect: "Different" },
    ],
    rules: [{ name: "no strcmp", never: /\b(strcmp|strncmp|strcasecmp|memcmp)\b/ }],
    tools: "address",
  },
  // Smallest and largest
  e7: {
    cases: [
      { show: "the output of main", expect: "min: -3\nmax: 98" },
      minMax("only positive numbers", [5, 9, 3]),
      minMax("only negative numbers", [-5, -9, -3]),
      minMax("sorted", [1, 2, 3, 4]),
      minMax("the other way round", [4, 3, 2, 1]),
      minMax("one number is both", [6]),
    ],
    functions: ["void min_max(int numbers[], int length, int *min, int *max)"],
    tools: "address",
  },
  // Squares on demand
  e8: {
    cases: [
      { stdin: "6", expect: squares(6) },
      { name: "only one", stdin: "1", expect: squares(1) },
      { name: "a larger block", stdin: "50", expect: squares(50) },
      { name: "asks again for at least 1", stdin: "0\n-3\n4", expect: squares(4) },
    ],
    rules: [{ name: "asks for memory with malloc", needs: /\b(malloc|calloc)\s*\(/ }],
    tools: "memory",
  },
  // A real copy
  e9: {
    cases: [
      { stdin: "hello", expect: "s: hello\nt: HELLO" },
      { name: "one letter", stdin: "a", expect: "s: a\nt: A" },
      { name: "nothing typed: the copy still needs its \\0", stdin: "", expect: "s:\nt:" },
      { name: "two words", stdin: "Hi you 2", expect: "s: Hi you 2\nt: HI YOU 2" },
      {
        name: "a copy lives at its own address",
        show: 'copy("abc")',
        call: 'extern void free(void *); char a[] = "abc"; char *b = copy(a); if (b == 0) say("NULL"); else { say("%s, %s", b, b == a ? "at the same address" : "at a new address"); if (b != a) free(b); }',
        expect: "abc, at a new address",
      },
    ],
    functions: ["char *copy(char *s)"],
    rules: [{ name: "no strdup", never: /\bstrn?dup\b/ }],
    tools: "memory",
  },
  // Glue two strings
  e10: {
    cases: [
      { stdin: "note\nbook", expect: "notebook" },
      { name: "a is empty", stdin: "\nbook", expect: "book" },
      { name: "b is empty", stdin: "note\n", expect: "note" },
      { name: "both are empty", stdin: "\n", expect: "" },
      { name: "with spaces", stdin: "one \n two", expect: "one  two" },
    ],
    tools: "memory",
  },
  // Three memory bugs
  e11: {
    cases: [
      { stdin: "5", expect: "#####" },
      { name: "one", stdin: "1", expect: "#" },
      { name: "a multiple of 8", stdin: "24", expect: "########################" },
      { name: "an empty line", stdin: "0", expect: "" },
    ],
    tools: "memory",
  },
  // A list that grows
  e12: {
    cases: [
      grow("", [4, 8, 15, 16, 23]),
      grow("nothing to store", []),
      grow("one number fits without realloc", [7]),
      grow("two numbers", [1, 2]),
      grow("exactly full", [1, 2, 3, 4, 5, 6, 7, 8]),
      grow("one more than that", [1, 2, 3, 4, 5, 6, 7, 8, 9]),
      grow("negative numbers", [-1, 5, -9]),
    ],
    rules: [{ name: "grows with realloc", needs: /\brealloc\s*\(/ }],
    tools: "memory",
  },
  // Look up a number
  e13: {
    cases: [
      { name: "the last line", stdin: "hagrid", expect: "+1-45", status: 0 },
      { name: "the first line", stdin: "mak", expect: "+1-2", status: 0 },
      { name: "a line in the middle", stdin: "david", expect: "+123-65", status: 0 },
      { name: "not in the file", stdin: "harry", expect: "Not found", status: 1 },
      { name: "only the start of a name", stdin: "hag", expect: "Not found", status: 1 },
      { name: "more than a name", stdin: "davidson", expect: "Not found", status: 1 },
    ],
    tools: "address",
    files: true,
  },
  // Hexdump
  e14: {
    cases: [
      { show: "example.txt", expect: dump("Hi!\nThis is CS50.\n") },
      dumpCase("one row that isn't full", "A"),
      dumpCase("exactly one row", "12345678"),
      dumpCase("exactly two rows", "Memory\tis bytes\n"),
      dumpCase("a tab, a newline and symbols", "a\tb\n~!@ {}"),
      dumpCase("the position needs more digits", "0123456789abcdef".repeat(17)),
    ],
    varyText: { find: /"Hi!\\nThis is CS50\.\\n"/, original: "Hi!\nThis is CS50.\n" },
    tools: "address",
    files: true,
  },
  // Secret file
  e15: {
    cases: [
      { stdin: "cs50", expect: secret("cs50") },
      { name: "a key with one letter", stdin: "k", expect: secret("k") },
      { name: "17 bytes don't divide evenly", stdin: "abc", expect: secret("abc") },
      { name: "a key longer than the file", stdin: "a really very long key", expect: secret("a really very long key") },
      scramble("the first file doesn't exist", "missing.txt", "x.bin"),
      scramble("the second file can't be created", "letter.txt", "no-such-folder/x.bin"),
    ],
    functions: ["bool scramble(char *from, char *to, char *key)"],
    tools: "address",
    files: true,
  },
};
