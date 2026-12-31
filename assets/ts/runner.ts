import type { RunResult } from "./types.js";
import { dedent, highlightLines } from "./highlight.js";
import { el } from "./dom.js";

/*
 * Runnable C code blocks.
 *
 * Write code inside the HTML like this (no escaping needed):
 *
 *   <script type="text/x-c" data-file="hello.c" data-run data-stdin="David">
 *   #include <stdio.h>
 *   ...
 *   </script>
 *
 * Attributes:
 *   data-file   file name shown in the header (default "main.c")
 *   data-run    adds a Run button (compiled & executed by the free Compiler Explorer API)
 *   data-stdin  default input; use \n between values (one line per get_* call)
 *   data-args   adds an "Arguments" box: command-line arguments after ./program, e.g. "David Malan"
 *   data-flags  extra compiler flags, e.g. "-g -fsanitize=address" to look for memory errors
 *   data-status also shows the exit status after the run, as `echo $?` would
 *   data-hl     lines to highlight, e.g. "3-5,8"
 *   data-badge  short tag in the header, e.g. "won't compile"
 *   data-noln   hide line numbers
 */

const API = "https://godbolt.org/api/compiler/";
const COMPILERS = ["cclang1917", "cg142"]; // clang 19 (what CS50 uses), gcc 14 as a fallback
const EOF_MARK = "__CS50NOTES_EOF__";

/**
 * Runs before the user's code: prints a marker at exit so we can tell whether output ended with "\n",
 * and sets argv[0] to "./program" (the sandbox names every executable output.s).
 * The last line is for programs checked with AddressSanitizer: when it looks for leaks, main has returned,
 * so an old copy of a pointer that is still lying around on the stack must not count as "in use".
 */
const prelude = (program: string) => `#include <stdio.h>
#include <stdlib.h>
static void cs50notes__end(void) { printf("${EOF_MARK}"); }
__attribute__((constructor)) static void cs50notes__init(int argc, char **argv) { atexit(cs50notes__end); if (argc > 0) argv[0] = "./${program}"; }
const char *__lsan_default_options(void) { return "use_stacks=0:use_registers=0"; }
`;

/**
 * Inserted right after `#include <cs50.h>`: wraps get_* so the value you typed is echoed,
 * which makes the output look like a real interactive terminal session.
 */
const ECHO_SHIM = `#include <limits.h>
#include <float.h>
static int cs50notes__ei(int v) __attribute__((unused));
static int cs50notes__ei(int v) { if (v != INT_MAX) printf("%i\\n", v); return v; }
static long cs50notes__el(long v) __attribute__((unused));
static long cs50notes__el(long v) { if (v != LONG_MAX) printf("%li\\n", v); return v; }
static char cs50notes__ec(char v) __attribute__((unused));
static char cs50notes__ec(char v) { if (v != CHAR_MAX) printf("%c\\n", v); return v; }
static float cs50notes__ef(float v) __attribute__((unused));
static float cs50notes__ef(float v) { if (v != FLT_MAX) printf("%g\\n", v); return v; }
static double cs50notes__ed(double v) __attribute__((unused));
static double cs50notes__ed(double v) { if (v != DBL_MAX) printf("%g\\n", v); return v; }
static char *cs50notes__es(char *v) __attribute__((unused));
static char *cs50notes__es(char *v) { if (v != NULL) printf("%s\\n", v); return v; }
#define get_int(...) cs50notes__ei(get_int(__VA_ARGS__))
#define get_long(...) cs50notes__el(get_long(__VA_ARGS__))
#define get_char(...) cs50notes__ec(get_char(__VA_ARGS__))
#define get_float(...) cs50notes__ef(get_float(__VA_ARGS__))
#define get_double(...) cs50notes__ed(get_double(__VA_ARGS__))
#ifdef get_string
#undef get_string
#define get_string(...) cs50notes__es(get_string(NULL, __VA_ARGS__))
#else
#define get_string(...) cs50notes__es(get_string(__VA_ARGS__))
#endif
`;

/** Build the exact source sent to the compiler. `#line` keeps error line numbers matching your file. */
export function buildSource(code: string, file: string): string {
  const lines = code.split("\n");
  const k = lines.findIndex((l) => /^\s*#\s*include\s*<cs50\.h>/.test(l));
  let body: string;
  if (k === -1) {
    body = `#line 1 "${file}"\n${code}`;
  } else {
    body =
      `#line 1 "${file}"\n` +
      lines.slice(0, k + 1).join("\n") +
      `\n${ECHO_SHIM}#line ${k + 2} "${file}"\n` +
      lines.slice(k + 1).join("\n");
  }
  const program = file.replace(/\.c$/, "").replace(/[^\w.-]/g, "_");
  return `#line 1 "cs50notes-prelude.h"\n${prelude(program)}${body}\n`;
}

/** Split a command line into arguments the way a shell does: spaces separate, quotes group. */
export function splitArgs(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote = "";
  let started = false;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = "";
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      started = true;
    } else if (/\s/.test(ch)) {
      if (started) out.push(cur);
      cur = "";
      started = false;
    } else {
      cur += ch;
      started = true;
    }
  }
  if (started) out.push(cur);
  return out;
}

export function buildRequest(code: string, file: string, stdin: string, args: string[] = [], flags = ""): object {
  return {
    source: buildSource(code, file),
    options: {
      userArguments: `-std=c17 -Wall -lm ${flags}`.trim(),
      executeParameters: { args, stdin },
      compilerOptions: { executorRequest: true, skipAsm: true },
      filters: { execute: true },
      tools: [],
      libraries: [{ id: "cs50", version: "910" }],
    },
    lang: "c",
    allowStoreCodeDebug: false,
  };
}

interface GbLine { text: string }
interface GbResponse {
  code?: number;
  didExecute?: boolean;
  timedOut?: boolean;
  truncated?: boolean;
  stdout?: GbLine[];
  stderr?: GbLine[];
  buildResult?: { code?: number; stdout?: GbLine[]; stderr?: GbLine[] };
}

const ANSI = /\x1b\[[0-9;]*[A-Za-z]/g;
const joinLines = (ls?: GbLine[]) => (ls ?? []).map((l) => l.text.replace(ANSI, "")).join("\n");

/**
 * AddressSanitizer's reports are long. Keep what helps: the kind of error, the lines of your own
 * program, and the summary. Leave out raw addresses, library internals and the dump of "shadow" memory.
 */
export function tidyReport(stderr: string): string {
  if (!/(Address|Leak)Sanitizer/.test(stderr)) return stderr;
  return stderr
    .replace(/Shadow bytes around[\s\S]*$/, "")
    .replace(/^(?:==\d+==)?Register values:\s*\n(?:.*=.*\n)*/m, "")
    .replace(/^AddressSanitizer:DEADLYSIGNAL\n/m, "")
    .split("\n")
    .filter((l) => !/^=+$/.test(l.trim()) && !/^HINT|^\s*\(longjmp/.test(l) && !(/^\s*#\d/.test(l) && !/\/app\/(?!output\.s)/.test(l)) && !/^\s*#\d.*cs50notes/.test(l))
    .map((l) => l
      .replace(/^==\d+==/, "")
      .replace(/^(\s*)#\d+ 0x[0-9a-f]+ in (\S+) \/app\/([^:]+):(\d+).*$/, "$1in $2, $3 line $4")
      .replace(/ on (?:unknown )?address 0x[0-9a-f]+(?: \(pc.*| at pc.*)$/, "")
      .replace(/ at 0x[0-9a-f]+ thread T0$/, "")
      .replace(/^0x[0-9a-f]+ is located (.*) region.*$/, "that is $1 block")
      .replace(/ by thread T0 here:/, " here:")
      .replace(/ on 0x[0-9a-f]+ in thread T0:/, "")
      .replace(/\/app\/([^:]+):(\d+):\d+/, "$1:$2"))
    .join("\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

export function parseResponse(d: GbResponse): RunResult {
  const buildOutput = (joinLines(d.buildResult?.stderr) + "\n" + joinLines(d.buildResult?.stdout))
    .replace(/cs50notes__e[a-z]\(/g, "(")
    .trim();
  const compiled = d.buildResult ? (d.buildResult.code ?? 0) === 0 : Boolean(d.didExecute);
  let stdout = joinLines(d.stdout);
  // Restore the trailing newline information using the marker printed at exit.
  if (stdout.endsWith(`\n${EOF_MARK}`) || stdout === EOF_MARK) {
    stdout = stdout.slice(0, -EOF_MARK.length);
  } else if (stdout.endsWith(EOF_MARK)) {
    stdout = stdout.slice(0, -EOF_MARK.length); // no trailing newline
  } else if (stdout) {
    stdout += "\n"; // crashed or killed before exit: assume a newline
  }
  const stderr = joinLines(d.stderr);
  const exitCode = d.didExecute ? (d.code ?? null) : null;
  // 137/143 = killed by SIGKILL/SIGTERM: the sandbox stopped a program that ran or printed too long
  const timedOut = Boolean(d.timedOut) || exitCode === 137 || exitCode === 143 || /timed out/i.test(stderr);
  return {
    ok: compiled && Boolean(d.didExecute) && exitCode === 0,
    compiled,
    stdout,
    stderr: compiled ? tidyReport(stderr.replace(/^Program returned: \d+\s*/m, "")) : "",
    buildOutput,
    exitCode,
    timedOut,
    truncated: Boolean(d.truncated),
  };
}

/** Compile & run C code remotely. Throws on network failure. */
export async function runC(code: string, file: string, stdin: string, args: string[] = [], flags = "", timeoutMs = 25000): Promise<RunResult> {
  return send(buildRequest(code, file, stdin, args, flags), timeoutMs);
}

/** Compiler Explorer is free and limits how much one visitor may run in a short time. */
export class TooManyRequests extends Error {}

/** Send a request to Compiler Explorer, trying the fallback compiler if the first one can't be reached. */
export async function send(request: object, timeoutMs = 25000): Promise<RunResult> {
  let lastError: unknown = null;
  for (const compiler of COMPILERS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(API + compiler + "/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(request),
        signal: ctrl.signal,
      });
      if (res.status === 429) throw new TooManyRequests("too many requests");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseResponse((await res.json()) as GbResponse);
    } catch (err) {
      if (err instanceof TooManyRequests) throw err; // asking again right away would only make it worse
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("request failed");
}

// ───────────────────────────── UI ─────────────────────────────

/** What other scripts (the exercise checker) can do with a code block. */
export interface CodeCard {
  file: string;
  /** The code as it is now, including edits that aren't "Done" yet. */
  getCode(): string;
  setCode(code: string): void;
  /** Called after every change: typing, setCode or Reset. */
  onChange(callback: () => void): void;
}

const cards = new WeakMap<Element, CodeCard>();

/** The code block that belongs to a .code-card element. */
export function codeCard(root: Element): CodeCard | undefined {
  return cards.get(root);
}

const ICON_PLAY = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>`;

function parseRanges(spec: string | undefined): Set<number> {
  const out = new Set<number>();
  if (!spec) return out;
  for (const part of spec.split(",")) {
    const [a, b] = part.split("-").map((x) => Number(x.trim()));
    if (!Number.isFinite(a)) continue;
    for (let i = a; i <= (Number.isFinite(b) ? b : a); i++) out.add(i);
  }
  return out;
}

/** Render highlighted code into a <pre>. Returns the line elements. */
export function renderCode(pre: HTMLElement, code: string, hl: Set<number> = new Set()): HTMLElement[] {
  const html = highlightLines(code);
  pre.innerHTML = "";
  const codeEl = el("code");
  const lines = html.map((h, i) => {
    const line = el("span", { class: hl.has(i + 1) ? "line hl" : "line", html: h || "" });
    codeEl.appendChild(line);
    return line;
  });
  pre.appendChild(codeEl);
  return lines;
}

function escapeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function enhance(script: HTMLScriptElement): void {
  const original = dedent(script.textContent ?? "");
  const file = script.dataset.file ?? "main.c";
  const runnable = script.hasAttribute("data-run");
  const hl = parseRanges(script.dataset.hl);
  const program = file.replace(/\.c$/, "");
  const flags = script.dataset.flags ?? "";
  const compile = flags ? `clang ${flags} ${file} -o ${program}` : `make ${program}`;
  let code = original;

  const card = el("div", { class: "code-card" });
  const dot = file.lastIndexOf(".");
  const fileLabel = el(
    "div",
    { class: "code-file" },
    el("span", {}, dot > 0 ? file.slice(0, dot) : file, dot > 0 ? el("span", { class: "ext" }, file.slice(dot)) : null),
    script.dataset.badge ? el("span", { class: "badge" }, script.dataset.badge) : null,
  );
  const copyBtn = el("button", { type: "button", class: "cbtn", title: "Copy code" }, el("span", { class: "label" }, "Copy"));
  const editBtn = el("button", { type: "button", class: "cbtn", title: "Edit this code" }, el("span", { class: "label" }, "Edit"));
  const resetBtn = el("button", { type: "button", class: "cbtn", title: "Restore the original code", hidden: true }, "Reset");
  const runBtn = el("button", { type: "button", class: "cbtn run", title: "Compile & run (⌘/Ctrl + Enter)", html: `${ICON_PLAY}<span>Run</span>` });
  const actions = el("div", { class: "code-actions" }, copyBtn, runnable ? editBtn : null, runnable ? resetBtn : null, runnable ? runBtn : null);
  card.append(el("div", { class: "code-head" }, fileLabel, actions));

  const body = el("div", { class: script.hasAttribute("data-noln") ? "code-body no-ln" : "code-body" });
  const pre = el("pre");
  body.appendChild(pre);
  renderCode(pre, code, hl);
  card.appendChild(body);

  const editor = el("textarea", { class: "code-editor", spellcheck: "false", autocapitalize: "off", autocomplete: "off", hidden: true, "aria-label": `Edit ${file}` });
  card.appendChild(editor);

  let stdinBox: HTMLTextAreaElement | null = null;
  let argsBox: HTMLInputElement | null = null;
  let output: HTMLElement | null = null;
  const listeners: (() => void)[] = [];
  const changed = () => listeners.forEach((callback) => callback());

  if (runnable) {
    const io = el("div", { class: "code-io" });
    if (script.hasAttribute("data-args")) {
      argsBox = el("input", { class: "field", type: "text", spellcheck: "false", autocapitalize: "off", autocomplete: "off", value: script.dataset.args ?? "", "aria-label": "Command-line arguments" });
      io.appendChild(el("div", { class: "stdin-row" }, el("label", {}, "Arguments", el("small", {}, `after ./${program}`)), argsBox));
    }
    const needsInput = script.hasAttribute("data-stdin") || /\bget_(int|string|char|float|double|long)\b/.test(code);
    if (needsInput) {
      stdinBox = el("textarea", { spellcheck: "false", rows: 1, "aria-label": "Program input" });
      stdinBox.value = (script.dataset.stdin ?? "").replace(/\\n/g, "\n");
      const lines = Math.min(6, Math.max(1, stdinBox.value.split("\n").length));
      stdinBox.style.height = `${lines * 19 + 18}px`;
      io.appendChild(el("div", { class: "stdin-row" }, el("label", {}, "Input", el("small", {}, "one value per line")), stdinBox));
    }
    output = el("pre", { class: "output", hidden: true, "aria-live": "polite" });
    io.appendChild(output);
    card.appendChild(io);
  }

  const syncFromEditor = () => {
    code = editor.value.replace(/\s+$/, "");
    renderCode(pre, code, code === original ? hl : new Set());
    resetBtn.hidden = code === original;
  };

  copyBtn.addEventListener("click", async () => {
    const text = card.classList.contains("editing") ? editor.value : code;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.querySelector(".label")!.textContent = "Copied ✓";
    } catch {
      copyBtn.querySelector(".label")!.textContent = "Press ⌘C";
    }
    setTimeout(() => (copyBtn.querySelector(".label")!.textContent = "Copy"), 1400);
  });

  editBtn.addEventListener("click", () => {
    const editing = card.classList.toggle("editing");
    if (editing) {
      editor.value = code;
      editor.style.height = `${Math.max(160, pre.scrollHeight + 4)}px`;
      body.hidden = true;
      editor.hidden = false;
      editor.focus();
      editBtn.querySelector(".label")!.textContent = "Done";
    } else {
      syncFromEditor();
      body.hidden = false;
      editor.hidden = true;
      editBtn.querySelector(".label")!.textContent = "Edit";
    }
  });

  const setCode = (next: string) => {
    editor.value = next;
    syncFromEditor();
    changed();
  };
  resetBtn.addEventListener("click", () => setCode(original));
  editor.addEventListener("input", () => {
    if (editor.scrollHeight > editor.clientHeight && editor.clientHeight < 600) editor.style.height = `${Math.min(600, editor.scrollHeight + 4)}px`;
    changed();
  });

  editor.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: t } = editor;
      editor.setRangeText("    ", s, t, "end");
      changed();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      runBtn.click();
    }
  });
  argsBox?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runBtn.click();
    }
  });
  stdinBox?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      runBtn.click();
    }
  });

  runBtn.addEventListener("click", async () => {
    if (!output) return;
    if (card.classList.contains("editing")) {
      code = editor.value.replace(/\s+$/, "");
      resetBtn.hidden = code === original;
    }
    runBtn.disabled = true;
    runBtn.querySelector("span")!.textContent = "Running…";
    output.hidden = false;
    output.innerHTML = `<span class="prompt">$ </span>${escapeText(compile)}\n<span class="meta">compiling on Compiler Explorer…</span><span class="cursor"></span>`;
    try {
      const argLine = argsBox?.value.trim() ?? "";
      const r = await runC(code, file, stdinBox?.value ?? "", splitArgs(argLine), flags);
      output.innerHTML = renderResult(r, program, compile, argLine, script.hasAttribute("data-status"));
    } catch (err) {
      const busy = err instanceof TooManyRequests;
      output.innerHTML = busy
        ? `<span class="err">Compiler Explorer needs a short break: too many programs in a short time. Try again in a minute.</span>`
        : `<span class="err">Couldn't reach Compiler Explorer (are you offline?).</span>\n` +
        `<span class="meta">Copy the code into cs50.dev and run it there:\n  ${escapeText(compile)}\n  ./${escapeText(program)}</span>`;
    } finally {
      runBtn.disabled = false;
      runBtn.querySelector("span")!.textContent = "Run";
    }
  });

  cards.set(card, {
    file,
    getCode: () => (card.classList.contains("editing") ? editor.value.replace(/\s+$/, "") : code),
    setCode,
    onChange: (callback) => listeners.push(callback),
  });
  script.replaceWith(card);
}

function renderResult(r: RunResult, program: string, compile: string, argLine = "", showStatus = false): string {
  const p = escapeText(program);
  let html = `<span class="prompt">$ </span>${escapeText(compile)}\n`;
  const diag = r.buildOutput
    .split("\n")
    .filter((l) => l.trim() && !l.includes("cs50notes-prelude"))
    .map((l) => {
      const cls = /error/i.test(l) ? "err" : /warning/i.test(l) ? "warn" : "meta";
      return `<span class="${cls}">${escapeText(l)}</span>`;
    })
    .join("\n");
  if (!r.compiled) {
    html += (diag || `<span class="err">compilation failed</span>`) + `\n<span class="meta">make: *** [${p}] Error 1</span>\n`;
    html += `<span class="prompt">$ </span><span class="cursor"></span>`;
    return html;
  }
  if (diag) html += diag + "\n";
  html += `<span class="prompt">$ </span>./${p}${argLine ? ` ${escapeText(argLine)}` : ""}\n`;
  html += escapeText(r.stdout);
  if (r.stderr.trim()) html += `<span class="err">${escapeText(r.stderr.trim())}</span>\n`;
  if (r.timedOut) {
    html += `${r.truncated ? `<span class="meta">… [output truncated]</span>\n` : ""}<span class="err">^C  The program was stopped: it ran or printed for too long (an infinite loop?). In a real terminal, press Ctrl-C.</span>\n`;
  } else {
    if (r.truncated) html += `<span class="meta">… [output truncated]</span>\n`;
    if (showStatus && r.exitCode !== null) {
      if (r.stdout && !r.stdout.endsWith("\n")) html += "\n";
      html += `<span class="prompt">$ </span>echo $?\n${r.exitCode}\n`;
    } else if (r.exitCode !== null && r.exitCode !== 0) html += `<span class="meta">[exit status ${r.exitCode}]</span>\n`;
  }
  html += `<span class="prompt">$ </span><span class="cursor"></span>`;
  return html;
}

export function initRunner(root: ParentNode = document): void {
  root.querySelectorAll<HTMLScriptElement>('script[type="text/x-c"]').forEach(enhance);
}
