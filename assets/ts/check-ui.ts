/*
 * "Check my program" under the starter code of an exercise: runs the week's tests (WeekNgit/checks.ts)
 * on the code in that box and shows what passed. The judging itself is in check.ts.
 */
import { $$, el } from "./dom.js";
import { setDone } from "./progress.js";
import { codeCard, tidyReport, TooManyRequests } from "./runner.js";
import { runCheck, type Check, type CheckResult, type Checks, type Piece, type TestResult } from "./check.js";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** The student's version of an exercise survives a reload. Saved in this browser only. */
function draftOf(week: number, id: string) {
  const key = `cs50notes:w${week}:${id}:code`;
  return {
    load(): string | null {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    save(code: string | null): void {
      try {
        if (code === null) localStorage.removeItem(key);
        else localStorage.setItem(key, code);
      } catch {
        /* storage may be unavailable (private mode): the draft just isn't saved */
      }
    },
  };
}

function terminal(pieces: Piece[]): HTMLElement {
  const pre = el("pre", { class: "terminal" });
  for (const p of pieces) pre.append(p.typed ? el("span", { class: "typed" }, p.text) : p.text);
  if (!pieces.some((p) => p.text.trim())) pre.replaceChildren(el("span", { class: "meta" }, "(nothing)"));
  return pre;
}

function testRow(t: TestResult, open: boolean): HTMLLIElement {
  const mark = { passed: "✓", failed: "✗", skipped: "–" }[t.state];
  const spoken = { passed: "Passed", failed: "Failed", skipped: "Not tested" }[t.state];
  const head = [
    el("span", { class: "mark", role: "img", "aria-label": spoken }, mark),
    el("span", { class: "what" }, t.title ? el("code", {}, t.title) : null, t.note ? el("span", { class: "note" }, t.note) : null, t.problem ? el("span", { class: "problem" }, t.problem) : null),
  ];
  const row = el("li", { class: t.state });
  if (t.want === undefined && !t.report) {
    row.append(el("div", { class: "test" }, ...head));
    return row;
  }
  const body = el("div", { class: "test-body" });
  if (t.want !== undefined) {
    body.append(
      el(
        "div",
        { class: "test-grid" },
        el("div", {}, el("p", { class: "sample-label" }, "Expected"), terminal([{ text: t.want, typed: false }])),
        t.session ? el("div", {}, el("p", { class: "sample-label" }, "Your program"), terminal(t.session)) : null,
      ),
    );
  }
  if (t.report) body.append(el("p", { class: "sample-label" }, "Memory checker"), el("pre", { class: "terminal" }, tidyReport(t.report)));
  row.append(el("details", { class: "test", open }, el("summary", {}, ...head), body));
  return row;
}

function show(result: CheckResult): HTMLElement[] {
  const out: HTMLElement[] = [];
  if (!result.compiled) {
    out.push(
      el("p", { class: "check-sum bad" }, el("b", {}, "It doesn't compile yet. "), "Fix the first error, then check again. No tests were run."),
      el("pre", { class: "terminal" }, result.buildOutput || "compilation failed"),
    );
  } else {
    const skipped = result.tests.filter((t) => t.state === "skipped").length;
    const all = result.passed === result.total;
    let text = `${result.passed} of ${plural(result.total, "test")} passed.`;
    if (all) text = result.total === 1 ? "The test passed." : `All ${result.total} tests passed.`;
    const more = all && skipped ? ` ${plural(skipped, "test")} couldn't run. Put the original data back into main to try everything.` : all ? " Marked as done." : "";
    out.push(el("p", { class: all && !skipped ? "check-sum good" : "check-sum bad" }, el("b", {}, text), more));
    const first = result.tests.findIndex((t) => t.state === "failed");
    out.push(el("ol", { class: "check-list" }, ...result.tests.map((t, i) => testRow(t, i === first))));
  }
  if (result.tips.length) out.push(el("ul", { class: "check-tips" }, ...result.tips.map((t) => el("li", {}, t))));
  return out;
}

function mount(exercise: HTMLElement, check: Check, week: number): void {
  const box = exercise.querySelector(".code-card"); // the first one is the starter code
  const card = box && codeCard(box);
  if (!box || !card) return;
  const starter = card.getCode();
  const draft = draftOf(week, exercise.id);

  const total = check.cases.length + (check.rules?.length ?? 0) + (check.tools === "memory" ? 1 : 0) + (check.files ? 1 : 0);
  const button = el("button", { type: "button", class: "btn sm" }, "Check my program");
  const file = el("input", { type: "file", accept: ".c,text/plain", hidden: true, "aria-label": "Open a .c file" });
  const open = el("button", { type: "button", class: "btn ghost sm", title: "Put a program from your computer into this box" }, "Open a .c file");
  const info = el("span", { class: "check-info" }, plural(total, "test"));
  const result = el("div", { class: "check-result", role: "status", hidden: true });
  box.append(el("div", { class: "check-bar" }, button, open, file, info), result);

  const saved = draft.load();
  if (saved !== null && saved !== starter) card.setCode(saved);

  let version = 0;
  card.onChange(() => {
    version++;
    const code = card.getCode();
    draft.save(code === starter ? null : code);
    if (!result.hidden) info.textContent = "The code has changed since this check.";
    result.classList.add("stale");
  });

  open.addEventListener("click", () => file.click());
  file.addEventListener("change", async () => {
    const chosen = file.files?.[0];
    file.value = ""; // so the same file can be opened again after a change
    if (!chosen) return;
    if (chosen.size > 100_000) {
      info.textContent = "That file is too large for a C program.";
      return;
    }
    card.setCode((await chosen.text()).replace(/\r\n/g, "\n"));
    info.textContent = `Opened ${chosen.name}`;
  });

  button.addEventListener("click", async () => {
    const code = card.getCode();
    const checked = version;
    if (code === starter) {
      info.textContent = "This is still the starter code. Press Edit to write your program, or open a .c file.";
      return;
    }
    button.disabled = true;
    button.textContent = "Checking…";
    info.textContent = plural(total, "test");
    try {
      const outcome = await runCheck(check, code, card.file);
      result.replaceChildren(...show(outcome));
      if (outcome.compiled && outcome.tests.every((t) => t.state === "passed")) setDone(week, exercise.id, true);
    } catch (err) {
      const busy = err instanceof TooManyRequests;
      result.replaceChildren(
        el("p", { class: "check-sum bad" }, el("b", {}, "The tests couldn't run. "), busy ? "Compiler Explorer needs a short break: too many programs in a short time. Try again in a minute." : "Compiler Explorer didn't answer. Are you offline? Your code is still here, so just try again."),
      );
    } finally {
      result.hidden = false;
      result.classList.toggle("stale", version !== checked);
      if (version !== checked) info.textContent = "The code has changed since this check.";
      button.disabled = false;
      button.textContent = "Check my program";
    }
  });
}

/** Add the checker to every exercise that has tests. */
export function mountChecks(checks: Checks, week: number): void {
  for (const exercise of $$(".exercise[id]")) {
    const check = checks[exercise.id];
    if (check) mount(exercise, check, week);
  }
}
