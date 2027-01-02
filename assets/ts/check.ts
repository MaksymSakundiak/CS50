/*
 * The exercise checker: runs a submitted program against test cases and judges the result.
 * No page code in here (that's check-ui.ts), so it also works in Node.
 *
 * Every week describes its tests in WeekNgit/checks.ts:
 *
 *   export const checks: Checks = {
 *     e1: {
 *       cases: [
 *         { stdin: "8", expect: "8 is even" },                            // types 8, compares the output
 *         { args: ["1", "/", "0"], expect: says(), status: 3 },           // command line, any text, exit status
 *         { show: "max(2, {4, 9})", call: "int a[] = {4, 9}; say(\"%i\", max(2, a));", expect: "9" },
 *       ],
 *       functions: ["int max(int length, int array[])"],                  // what `call` needs
 *       rules: [{ name: "no loops", never: /\b(for|while)\b/ }],          // checked in the source code
 *       tools: "address",                                                 // also catch out-of-bounds access
 *     },
 *   };
 *
 * Output is compared line by line. Prompts, blank lines and spaces at the end of a line don't matter.
 */
import type { RunResult } from "./types.js";
import { harness } from "./check-harness.js";
import { send } from "./runner.js";

// ───────────────────────────── describing tests ─────────────────────────────

/** Judges the output lines (or the whole session, with prompts) itself. Returns true, or a sentence that says what's wrong. */
export interface Judge {
  want: string;
  test: (lines: string[], session: string) => true | string;
}

export interface Case {
  /** Why this case is interesting, e.g. "a tie". */
  name?: string;
  /** What gets typed, one line per value. "" is a blank line; leave it out to type nothing. */
  stdin?: string;
  /** Command-line arguments. */
  args?: string[];
  /** C code to run instead of main. It calls the student's function and prints with say(), which is printf. It can use the types of the program, such as node. */
  call?: string;
  /** How to show the test when the input doesn't explain it, e.g. "max(2, {4, 9})". */
  show?: string;
  /** Other numbers for the ones found by `vary`. */
  values?: number[];
  /** Another text for the one found by `varyText`. */
  text?: string;
  expect: string | Judge;
  /** The exit status, if the exercise asks for a certain one. */
  status?: number;
  /** What to say if this test takes too long, when a slow algorithm is the likely reason. */
  slow?: string;
}

export interface Rule {
  name: string;
  /** The code may not contain this… */
  never?: RegExp;
  /** …or has to contain this. */
  needs?: RegExp;
  /** Look inside the string literals instead of at the code around them. */
  strings?: boolean;
}

export interface Check {
  cases: Case[];
  /** Prototypes of the functions that `call` uses, as the student writes them. */
  functions?: string[];
  rules?: Rule[];
  /** "address": stop at out-of-bounds access. "memory": also report memory that's never freed. "overflow": report int overflows. */
  tools?: "address" | "memory" | "overflow";
  /** Also check that every opened file is closed. */
  files?: boolean;
  /** For programs with fixed data: finds the numbers (group 1 of each pattern) that `values` replaces. */
  vary?: { find: RegExp[]; original: number[] };
  /** The same for one string literal (the whole match). */
  varyText?: { find: RegExp; original: string };
}

export type Checks = Record<string, Check>;

/** Any text will do, or any text that matches a pattern. */
export function says(pattern?: RegExp, want = "(a short message)"): Judge {
  return {
    want,
    test: (lines) => {
      if (!lines.length) return "Your program printed nothing.";
      return !pattern || pattern.test(lines.join("\n")) || "The message doesn't say what it should.";
    },
  };
}

/** These lines have to appear in this order. Other lines are fine. */
export function includes(...wanted: string[]): Judge {
  return {
    want: wanted.join("\n"),
    test: (lines) => {
      let from = 0;
      for (const w of wanted) {
        const at = lines.indexOf(w, from);
        if (at === -1) return `This line is missing: ${w}`;
        from = at + 1;
      }
      return true;
    },
  };
}

// ───────────────────────────── results ─────────────────────────────

/** A piece of the terminal session: printed by the program, or typed by the test. */
export interface Piece {
  text: string;
  typed: boolean;
}

export interface TestResult {
  state: "passed" | "failed" | "skipped";
  /** The input, call or data of this test. */
  title: string;
  /** Why the test is interesting, or the name of a rule. */
  note: string;
  /** What went wrong, in a sentence. */
  problem: string;
  /** Not set for rules, which have no output. */
  want?: string;
  session?: Piece[];
  /** The memory checker's report. */
  report?: string;
}

export interface CheckResult {
  compiled: boolean;
  /** The compiler's messages, without anything about the harness. */
  buildOutput: string;
  tests: TestResult[];
  passed: number;
  /** Tests that count: everything except skipped ones that couldn't be run for this program. */
  total: number;
  /** Things that aren't wrong but worth knowing, or help with a compiler error. */
  tips: string[];
}

// ───────────────────────────── building the request ─────────────────────────────

/** Split C code into what's outside and what's inside its string literals. Comments are dropped. */
export function splitCode(source: string): { code: string; strings: string } {
  let strings = "";
  const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (m) => {
    if (m[0] === "/") return " ";
    if (m[0] === '"') strings += `${m.slice(1, -1)}\n`;
    return m[0] + m[0];
  });
  return { code, strings };
}

/** Replace the fixed numbers of a program by ones that differ from test to test. Null if they can't all be found. */
function varyNumbers(source: string, vary: { find: RegExp[]; original: number[] }): string | null {
  let n = 0;
  for (const find of vary.find) {
    // An old version of the data may still be there as a comment: blank out comments while searching
    const visible = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"/g, (c) => (c[0] === "/" ? c.replace(/[^\n]/g, " ") : c));
    const m = find.exec(visible);
    if (!m || m[1] === undefined) return null;
    const at = m.index + m[0].lastIndexOf(m[1]);
    const swapped = m[1].replace(/-?\d+/g, () => `cs50notes__v(${n++})`);
    source = source.slice(0, at) + swapped + source.slice(at + m[1].length);
  }
  return n === vary.original.length ? source : null;
}

interface Attempt {
  calls: boolean;
  vary: boolean;
}

function buildCheck(check: Check, source: string, file: string, attempt: Attempt): object | null {
  let user: string | null = source;
  if (attempt.vary && check.vary) user = varyNumbers(user, check.vary);
  if (attempt.vary && check.varyText && user !== null) {
    user = check.varyText.find.test(user) ? user.replace(check.varyText.find, () => `"%s", cs50notes__text()`) : null;
  }
  if (user === null) return null;

  const program = `./${file.replace(/\.c$/, "")}`;
  const calls = check.cases.filter((c) => c.call !== undefined);
  let code = `int cs50notes__v(int); const char *cs50notes__text(void);\n#line 1 "${file}"\n${user}\n`;
  if (attempt.calls && calls.length) {
    code += `#line 1 "checker.c"\n${(check.functions ?? []).map((f) => `${f.replace(/\bstring\b/g, "char *").replace(/\bbool\b/g, "_Bool")};`).join("\n")}
#define say(...) __builtin_printf(__VA_ARGS__)
void cs50notes__call(int);
void cs50notes__call(int k)
{
    switch (k)
    {
${calls.map((c, i) => `        case ${i}: { ${c.call} say("\\n"); } break;`).join("\n")}
    }
}
`;
  }
  const flags = { none: "", address: "-g -fsanitize=address", memory: "-g -fsanitize=address", overflow: "-g -fsanitize=signed-integer-overflow" }[check.tools ?? "none"];
  const contents = harness(
    check.cases.map((c) => ({
      stdin: c.stdin === undefined ? "" : `${c.stdin}\n`,
      args: [program, ...(c.args ?? [])],
      call: c.call === undefined ? -1 : calls.indexOf(c),
      values: c.values ?? check.vary?.original ?? [],
      text: c.text ?? check.varyText?.original ?? "",
    })),
    check.tools === "memory",
  );
  return {
    source: code,
    files: [{ filename: "cs50notes-check.c", contents }],
    options: {
      userArguments: `-std=c17 -Wall -lm ${flags} cs50notes-check.c`,
      executeParameters: { args: [], stdin: "" },
      compilerOptions: { executorRequest: true, skipAsm: true },
      filters: { execute: true },
      tools: [],
      libraries: [{ id: "cs50", version: "910" }],
    },
    lang: "c",
    allowStoreCodeDebug: false,
  };
}

// ───────────────────────────── reading the report ─────────────────────────────

interface Run {
  exit: number;
  signal: number;
  tooSlow: boolean;
  tooLong: boolean;
  out: string;
  err: string;
}

function unescape(line: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < line.length; i++) {
    if (line[i] !== "\\") bytes.push(line.charCodeAt(i));
    else if (line[++i] === "n") bytes.push(10);
    else {
      bytes.push(parseInt(line.slice(i + 1, i + 3), 16));
      i += 2;
    }
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

function readReport(stdout: string): Map<number, Run> {
  const runs = new Map<number, Run>();
  let run: Run | undefined;
  for (const line of stdout.split("\n")) {
    const head = /^@case (\d+) (-?\d+) (\d+) (\d) (\d)$/.exec(line);
    if (head) {
      run = { exit: Number(head[2]), signal: Number(head[3]), tooSlow: head[4] === "1", tooLong: head[5] === "1", out: "", err: "" };
      runs.set(Number(head[1]), run);
    } else if (run && line.startsWith("@out ")) run.out = unescape(line.slice(5));
    else if (run && line.startsWith("@err ")) run.err = unescape(line.slice(5)).replace(/\x1b\[[0-9;]*[A-Za-z]/g, "");
  }
  return runs;
}

/** The session as it would look in a terminal. */
function session(out: string): Piece[] {
  const pieces: Piece[] = [];
  for (const m of out.replace(/\x04|\x05\d/g, "").matchAll(/\x01([^\x02]*)\x02|([^\x01]+)/g)) {
    pieces.push(m[1] !== undefined ? { text: m[1], typed: true } : { text: m[2], typed: false });
  }
  return pieces;
}

const tidyLines = (text: string) => text.split("\n").map((l) => l.trimEnd()).filter((l) => l !== "");

/** Only what the program printed: no prompts, no typed input, no blank lines. */
function outputLines(out: string): string[] {
  return tidyLines(out.replace(/\x04|\x05\d/g, "").replace(/[^\n\x02]*\x01[^\x02]*\x02/g, ""));
}

/**
 * Only what it printed after the last input. Some programs print a whole line before they ask, such as
 * "Invalid, try again". That's fine, unless it looks like one of the results: then this returns null.
 */
function finalLines(out: string, want: string): string[] | null {
  const last = out.lastIndexOf("\x02");
  if (last === -1) return null;
  const kind = (line: string) => line.trim().split(/\s+/)[0].replace(/\d+/g, "#");
  const results = new Set(tidyLines(want).map(kind));
  if (outputLines(out.slice(0, last + 1)).some((l) => results.has(kind(l)))) return null;
  return outputLines(out.slice(last + 1));
}

/** Prompts on a line of their own, such as "Name:", right before the input they ask for. */
const withoutPromptLines = (out: string): string => out.replace(/(^|[\n\x02])[^\n\x01\x02]*[:?][ \t]*\n(?=\x01)/g, "$1");

// ───────────────────────────── judging ─────────────────────────────

const MEMORY_ERRORS: [RegExp, string][] = [
  [/stack-overflow/, "It called itself so often that the stack overflowed. Does the recursion ever reach its base case?"],
  [/heap-use-after-free/, "It uses memory that was already freed"],
  [/double-free/, "It frees the same memory twice"],
  [/attempting free/, "It frees something that didn't come from malloc"],
  [/AddressSanitizer: FPE/, "It crashed: it divides by zero"],
  [/SEGV/, "It crashed with a segmentation fault: it went to an address that isn't its own (NULL, perhaps?)"],
  [/WRITE of size/, "It writes outside an array or a string"],
  [/READ of size/, "It reads outside an array or a string"],
  [/./, "It broke a memory rule"],
];

/** The first line of the student's own file that a report mentions. */
function lineIn(report: string, file: string): string {
  const m = new RegExp(`${file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?::| line )(\\d+)`).exec(report);
  return m ? ` (line ${m[1]})` : "";
}

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, "");

/** Compare with the expected lines. Returns "" or what's different. */
function compare(lines: string[], want: string): string {
  const wanted = tidyLines(want);
  if (lines.length === wanted.length && lines.every((l, i) => l === wanted[i])) return "";
  const got = lines.join("\n");
  const goal = wanted.join("\n");
  if (got.includes("\0")) return "Your output contains the invisible character \\0. Does a loop go one step too far?";
  if (!lines.length) return "Your program printed nothing.";
  if (got.replace(/\s+/g, "") === goal.replace(/\s+/g, "")) return "Almost: only the spaces or line breaks are different.";
  if (squash(got) === squash(goal)) return "Almost: only capital and small letters are different.";
  if (squash(got).replace(/[^a-z0-9-]/g, "") === squash(goal).replace(/[^a-z0-9-]/g, "")) return "Almost: only the punctuation is different.";
  if (lines.length > wanted.length && includes(...wanted).test(lines, "") === true) return "The right lines are there, but your program prints more than that.";
  if (lines.length < wanted.length && lines.every((l, i) => l === wanted[i])) return "It starts correctly, but then something is missing.";
  return "The output is different.";
}

function judge(c: Case, run: Run, file: string): { problem: string; report?: string } {
  const askedTooMuch = run.out.includes("\x04");
  const memory = /ERROR: AddressSanitizer/.test(run.err);
  const extraInput = "Your program asks for more input than this test types.";
  if (memory) {
    const what = MEMORY_ERRORS.find(([find]) => find.test(run.err))![1];
    return { problem: what.endsWith("?") ? what : `${what}${lineIn(run.err, file)}.`, report: run.err };
  }
  if (run.tooLong) return { problem: askedTooMuch ? extraInput : "It was stopped because it kept on printing. Is there a loop that never ends?" };
  if (run.tooSlow) return { problem: askedTooMuch ? extraInput : c.slow ?? "It was stopped after 1 second. Is there a loop that never ends?" };
  if (run.signal === 8) return { problem: "It crashed: it divides by zero." };
  if (run.signal === 11) return { problem: "It crashed with a segmentation fault: it touched memory that isn't its own." };
  if (run.signal) return { problem: `It crashed (signal ${run.signal}).` };
  if (/signed integer overflow/.test(run.err)) return { problem: `A calculation overflows${lineIn(run.err, file)}.` };

  const expect = c.expect;
  const everything = session(run.out).map((p) => p.text).join("");
  const problemWith = (lines: string[]): string => {
    if (typeof expect === "string") return compare(lines, expect);
    const verdict = expect.test(lines, everything);
    return verdict === true ? "" : verdict;
  };
  let verdict = problemWith(outputLines(run.out));
  if (verdict) {
    const lines = finalLines(run.out, typeof expect === "string" ? expect : expect.want);
    if (lines && !problemWith(lines)) verdict = "";
  }
  if (verdict && !problemWith(outputLines(withoutPromptLines(run.out)))) verdict = "";
  if (verdict) return { problem: askedTooMuch ? `${extraInput} ${verdict}` : verdict };
  const leaked = /LeakSanitizer/.test(run.err); // then the exit status is the memory checker's own
  if (c.status !== undefined && !leaked && run.exit !== c.status) {
    return { problem: `The output is right, but main should return ${c.status}. It returned ${run.exit}.` };
  }
  return { problem: "" };
}

/** How a test is shown: the typed input, the command line, or the text the test brings along. */
function titleOf(c: Case, file: string): string {
  if (c.show !== undefined) return c.show;
  if (c.args) return [`./${file.replace(/\.c$/, "")}`, ...c.args].join(" ");
  if (c.stdin !== undefined) return c.stdin === "" ? "↵" : c.stdin.split("\n").map((l) => `${l} ↵`).join(" ");
  return "";
}

function checkRules(rules: Rule[], source: string): TestResult[] {
  const { code, strings } = splitCode(source);
  return rules.map((rule) => {
    const text = rule.strings ? strings : code;
    const hit = rule.never?.exec(text);
    const missing = rule.needs !== undefined && !rule.needs.test(text);
    const problem = hit ? `Your code contains this: ${hit[0].trim()}` : missing ? "Your code doesn't do this yet." : "";
    return { state: problem ? "failed" : "passed", title: "", note: rule.name, problem };
  });
}

/** Functions the tests want to call but can't: they're missing, or they look different. */
function unusable(buildOutput: string, functions: string[]): string[] {
  return functions.filter((f) => {
    const name = /(\w+)\s*\(/.exec(f)![1];
    return new RegExp(`undefined reference to [\`'‘]${name}['’]|checker\\.c:\\d+:\\d+: error: [^\\n]*[\`'‘]${name}['’]`).test(buildOutput);
  });
}

/** Errors only in the test code, not in the program: then a struct that the tests use must have changed. */
const typesDiffer = (buildOutput: string): boolean => /^checker\.c:\d+:\d+: error:/m.test(buildOutput) && !/^(?!checker\.c:)[^\s:]+:\d+:\d+: (?:fatal )?error:/m.test(buildOutput);

/** The two errors that say the least about what's really missing. */
function compilerHelp(buildOutput: string): string[] {
  if (/undefined reference to [`'‘]main['’]/.test(buildOutput)) return ["There's no main. Send the whole program, not just one function."];
  const unknown = /call to undeclared (?:library )?function '(\w+)'/.exec(buildOutput);
  return unknown ? [`The compiler doesn't know ${unknown[1]}. Is an #include missing, or is it spelled differently?`] : [];
}

/** Compile a program and run all the tests. Throws if Compiler Explorer can't be reached. */
export async function runCheck(check: Check, source: string, file: string): Promise<CheckResult> {
  const attempt: Attempt = { calls: check.cases.some((c) => c.call !== undefined), vary: Boolean(check.vary ?? check.varyText) };
  let blamed = "";
  let r: RunResult;
  for (;;) {
    let request = buildCheck(check, source, file, attempt);
    if (request === null) {
      attempt.vary = false;
      request = buildCheck(check, source, file, attempt)!;
    }
    r = await send(request, 40000);
    if (r.compiled) break;
    const bad = attempt.calls ? unusable(r.buildOutput, check.functions ?? []) : [];
    if (bad.length || (attempt.calls && typesDiffer(r.buildOutput))) {
      blamed = bad.length ? bad.join(" and ") : `${(check.functions ?? []).join(" and ")}, with the same struct as in the example`;
      attempt.calls = false;
    } else if (attempt.vary) attempt.vary = false; // e.g. the data is static, so it can't change from test to test
    else break;
  }

  const buildOutput = r.buildOutput
    .split("\n")
    .filter((l) => !l.includes("cs50notes"))
    .join("\n")
    .trim();
  if (!r.compiled) return { compiled: false, buildOutput, tests: [], passed: 0, total: check.cases.length, tips: compilerHelp(buildOutput) };

  const runs = readReport(r.stdout);
  if (!runs.size) throw new Error("the checker didn't start");

  const tips: string[] = [];
  const tests = check.cases.map((c, i): TestResult => {
    const run = runs.get(i);
    const base = { title: titleOf(c, file), note: c.name ?? "", want: typeof c.expect === "string" ? c.expect : c.expect.want };
    if (c.call !== undefined && !attempt.calls) {
      return { ...base, state: "failed", problem: `The checker can't call your function. It has to look exactly like this: ${blamed}` };
    }
    if ((c.values || c.text !== undefined) && !attempt.vary) return { ...base, state: "skipped", problem: "Not tested: the checker didn't find the original data in your program." };
    if (!run) return { ...base, state: "failed", problem: "Not run, because two other tests already took too long." };
    const { problem, report } = judge(c, run, file);
    return { ...base, state: problem ? "failed" : "passed", problem, session: session(run.out), report };
  });
  if (tests.some((t) => t.state === "skipped")) tips.push("You changed the data in main, so the checker could only try your version of it.");

  tests.push(...checkRules(check.rules ?? [], source));
  if (check.tools === "memory") {
    const leak = [...runs.values()].find((x) => /LeakSanitizer/.test(x.err));
    const bytes = Number(/(\d+) byte\(s\) leaked/.exec(leak?.err ?? "")?.[1] ?? 0);
    const line = /\d+/.exec(lineIn(leak?.err ?? "", file))?.[0];
    const what = bytes === 1 ? "1 byte was never freed. It was" : `${bytes || "Some"} bytes were never freed. They were`;
    tests.push({
      state: leak ? "failed" : "passed",
      title: "",
      note: "all memory is freed",
      problem: leak ? (line ? `${what} allocated in line ${line}.` : what.replace(/ (It was|They were)$/, "")) : "",
      report: leak?.err,
    });
  }
  if (check.files) {
    const open = [...runs.values()].some((x) => /\x05\d/.test(x.out));
    tests.push({ state: open ? "failed" : "passed", title: "", note: "all files are closed", problem: open ? "A file was still open at the end. Every fopen needs an fclose, on every way out of the program." : "" });
  }

  for (const m of buildOutput.matchAll(/^[^\s:]+:(\d+):\d+: warning: (.*?)(?: \[-W[^\]]*\])?$/gm)) tips.push(`The compiler warns about line ${m[1]}: ${m[2]}`);
  const last = check.cases.findIndex((c, i) => c.call === undefined && runs.get(i)?.exit === 0);
  const text = last === -1 ? "" : runs.get(last)!.out.replace(/\x05\d/g, "");
  if (text && !/[\n\x02\x04]$/.test(text)) tips.push("Your output doesn't end with \\n, so the next prompt of the terminal would appear on the same line.");

  const counted = tests.filter((t) => t.state !== "skipped");
  return { compiled: true, buildOutput, tests, passed: counted.filter((t) => t.state === "passed").length, total: counted.length, tips: [...new Set(tips)] };
}
