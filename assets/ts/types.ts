/** Shared types used across the site. */

export type WeekStatus = "live" | "soon";

export interface Week {
  /** Lecture number, e.g. 1 for "Week 1". */
  n: number;
  title: string;
  topics: string[];
  status: WeekStatus;
  /** How many practice problems the week's exercises page has (for progress bars). */
  exercises?: number;
}

export interface RunResult {
  /** True when the program compiled and exited with status 0. */
  ok: boolean;
  compiled: boolean;
  stdout: string;
  stderr: string;
  /** Compiler output (errors and warnings), ANSI colours stripped. */
  buildOutput: string;
  exitCode: number | null;
  timedOut: boolean;
  truncated: boolean;
}

/** One token produced by the C syntax highlighter. */
export interface Token {
  type: "com" | "kw" | "type" | "const" | "str" | "esc" | "num" | "pp" | "hdr" | "fn" | "op" | "plain";
  text: string;
}

/** A value passed to the mini printf implementation. */
export type CArg =
  | { kind: "int"; value: bigint; long: boolean }
  | { kind: "double"; value: number }
  | { kind: "char"; value: number }
  | { kind: "string"; value: string };
