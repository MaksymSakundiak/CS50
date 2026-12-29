/*
 * Week 2 (Arrays): interactive widgets for the lecture page.
 * Each widget is mounted on <div data-widget="name"> in index.html.
 */
import { mountWidgets } from "../assets/ts/site.js";
import { el, segmented } from "../assets/ts/dom.js";
import { splitArgs } from "../assets/ts/runner.js";
import { escapeHtml } from "../assets/ts/highlight.js";
import { CodeView, bitsView, panel, term } from "../assets/ts/widgets.js";

// ───────────────────────────── shared helpers ─────────────────────────────

const hint = (html: string) => el("p", { class: "hint", html });

/** One box of memory: a value with a label underneath. */
function cell(value: string, label: string, cls = ""): HTMLElement {
  return el("div", { class: `mem-cell ${cls}`.trim() }, el("span", { class: "v" }, value), el("span", { class: "k" }, label));
}

function textField(value: string, label: string, style = "flex:1 1 200px", maxlength = 40): HTMLInputElement {
  return el("input", { class: "field", type: "text", value, maxlength, style, spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": label });
}

/** The bytes C would store for this text (UTF-8, like a real terminal sends). */
const bytesOf = (text: string) => [...new TextEncoder().encode(text)];
const showByte = (b: number) => (b === 32 ? "␣" : b > 32 && b < 127 ? String.fromCharCode(b) : "·");

// ───────────────────────────── 1. step-through debugger ─────────────────────────────

function debuggerDemo(body: HTMLElement): void {
  const source = (op: string) => `#include <cs50.h>
#include <stdio.h>

void print_column(int height);

int main(void)
{
    int h = get_int("Height: ");
    print_column(h);
}

void print_column(int height)
{
    for (int i = 0; i ${op} height; i++)
    {
        printf("#\\n");
    }
}`;
  let op = "<=";
  let line = 8;
  let h: number | null = null;
  let height: number | null = null;
  let i: number | null = null;
  let printed = "";
  let note = "";

  const view = new CodeView(source(op));
  const vars = el("dl", { class: "kv" });
  const out = term();
  const explain = el("div", { class: "explain-box" });
  const over = el("button", { class: "btn sm", type: "button" }, "Step over");
  const into = el("button", { class: "btn ghost sm", type: "button" }, "Step into");
  const reset = el("button", { class: "btn ghost sm", type: "button" }, "↺ Restart");
  const passes = (x: number, limit: number) => (op === "<=" ? x <= limit : x < limit);

  const render = () => {
    view.mark([line]);
    const garbage = '<span class="bool-f">garbage</span>';
    const rows: [string, string][] = height === null ? [["h", h === null ? garbage : String(h)]] : [["height", String(height)], ["i", i === null ? garbage : String(i)]];
    vars.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
    out.innerHTML = escapeHtml(printed) + '<span class="cursor"></span>';
    explain.innerHTML = note;
    over.disabled = line === 10;
    into.disabled = line !== 9;
  };
  const restart = () => {
    line = 8;
    h = height = i = null;
    printed = "";
    note = "Paused at the breakpoint, <b>before</b> line 8 runs. <code>h</code> exists but has no value yet, so it holds garbage.";
    render();
  };
  const step = (enter: boolean) => {
    if (line === 8) {
      h = 3;
      printed += "Height: 3\n";
      line = 9;
      note = "The user typed 3, so <code>h</code> is 3. Now choose: <b>step over</b> runs all of <code>print_column</code> at once, <b>step into</b> goes inside it.";
    } else if (line === 9 && !enter) {
      const bricks = op === "<=" ? 4 : 3;
      printed += "#\n".repeat(bricks);
      line = 10;
      note = `The whole function ran in one step and printed <b>${bricks}</b> bricks.${bricks === 4 ? " We asked for 3! The bug must be inside <code>print_column</code>. Restart and step <b>into</b> it." : " Correct!"}`;
    } else if (line === 9) {
      height = h;
      line = 14;
      note = "Now we're inside <code>print_column</code>. It has its own variables: <code>height</code> is a copy of <code>h</code>, and <code>i</code> isn't initialized yet.";
    } else if (line === 14) {
      i = i === null ? 0 : i + 1;
      const ok = passes(i, height!);
      line = ok ? 16 : 18;
      note = `<code>i</code> is ${i}. Is <code>${i} ${escapeHtml(op)} ${height}</code>? <b class="${ok ? "bool-t" : "bool-f"}">${ok}</b>${ok ? (i === 3 ? ". There's the bug: a <b>fourth</b> lap, because <code>&lt;=</code> includes 3." : ", so run the body.") : ", so the loop ends."}`;
    } else if (line === 16) {
      printed += "#\n";
      line = 14;
      note = `Printed brick number ${i! + 1}. Back to the top for <code>i++</code> and the next check.`;
    } else if (line === 18) {
      height = i = null;
      line = 10;
      note = `The function returned. Total bricks: <b>${op === "<=" ? 4 : 3}</b>.`;
    }
    render();
  };
  over.addEventListener("click", () => step(false));
  into.addEventListener("click", () => step(true));
  reset.addEventListener("click", restart);
  const seg = segmented([{ value: "<=", label: "buggy: i <= height" }, { value: "<", label: "fixed: i < height" }], op, (v) => {
    op = v;
    view.set(source(op));
    restart();
  });
  body.append(
    el("div", { class: "controls" }, seg),
    el("div", { class: "widget-grid" }, view.root, el("div", { style: "display:grid;gap:12px" }, panel("Variables", vars), panel("Terminal", out))),
    explain,
    el("div", { class: "controls", style: "margin:14px 0 0" }, over, into, reset),
  );
  restart();
}

// ───────────────────────────── 2. the four steps of compiling ─────────────────────────────

function fourSteps(body: HTMLElement): void {
  const stages = [
    {
      label: "1 · preprocess", title: "#include → text",
      code: "string get_string(…);\nint printf(…);\n\nint main(void)\n{\n  string name = …",
      explain: "<b>Preprocessing.</b> Every line starting with <code>#</code> is handled first. <code>#include &lt;cs50.h&gt;</code> is replaced by the contents of that header file, which contain the <b>prototypes</b> of <code>get_string</code> and friends. The result is still C. See it yourself with <code>clang -E hello.c</code>.",
    },
    {
      label: "2 · compile", title: "C → assembly",
      code: "main:\n  pushq %rbp\n  movq  %rsp, %rbp\n  …\n  callq get_string\n  callq printf",
      explain: "<b>Compiling</b> (in the narrow sense). The C becomes <b>assembly</b>: tiny instructions specific to one kind of CPU. You can spot the function names in it. Stop here with <code>clang -S hello.c</code>, which writes <code>hello.s</code>.",
    },
    {
      label: "3 · assemble", title: "assembly → 0s and 1s",
      code: "01111111 01000101\n01001100 01000110\n00000010 00000001\n00000001 00000000\n…",
      explain: "<b>Assembling.</b> Each instruction becomes machine code, saved as an <b>object file</b>. It isn't runnable yet: the code for <code>get_string</code> and <code>printf</code> is missing. Stop here with <code>clang -c hello.c</code>, which writes <code>hello.o</code>.",
    },
    {
      label: "4 · link", title: "combine everything",
      code: "hello.o   (yours)\n+ cs50    (-lcs50)\n+ C library (printf)\n= hello",
      explain: "<b>Linking.</b> Your 0s and 1s are combined with the already-compiled 0s and 1s of the libraries you used. The result is one executable: <code>hello</code>. Forget <code>-lcs50</code> and this is the step that fails.",
    },
  ];
  const explain = el("div", { class: "explain-box" });
  const boxes = stages.map((s) => el("div", { class: "stage" }, el("div", { class: "label" }, s.label), el("div", { class: "title" }, s.title), el("pre", {}, s.code)));
  let step = 0;
  const prev = el("button", { class: "btn ghost sm", type: "button" }, "← Back");
  const next = el("button", { class: "btn sm", type: "button" }, "Next step →");
  const show = (k: number) => {
    step = k;
    boxes.forEach((b, j) => {
      b.classList.toggle("on", j === step);
      b.classList.toggle("past", j < step);
    });
    explain.innerHTML = stages[step].explain;
    prev.disabled = step === 0;
    next.disabled = step === stages.length - 1;
  };
  boxes.forEach((b, k) => b.addEventListener("click", () => show(k)));
  prev.addEventListener("click", () => show(step - 1));
  next.addEventListener("click", () => show(step + 1));
  body.append(el("div", { class: "pipeline" }, ...boxes), explain, el("div", { class: "controls", style: "margin:14px 0 0" }, prev, next));
  show(0);
}

// ───────────────────────────── 3. variables in RAM ─────────────────────────────

function ramDemo(body: HTMLElement): void {
  const SIZE = 32;
  const kinds: [string, number][] = [["bool", 1], ["char", 1], ["int", 4], ["float", 4], ["long", 8], ["double", 8], ["int[3]", 12], ['"HI!"', 4]];
  let stored: [string, number][] = [["char", 1], ["int", 4]];
  const grid = el("div", { class: "ram" });
  const info = el("div", { class: "explain-box" });
  const used = () => stored.reduce((sum, [, n]) => sum + n, 0);
  const render = (message = "") => {
    const cells: HTMLElement[] = [];
    stored.forEach(([name, n], v) => {
      for (let b = 0; b < n; b++) cells.push(el("span", { class: v % 2 ? "b" : "a", title: `${name}, byte ${b + 1} of ${n}` }, b === 0 ? name.replace("[3]", "[]").replace("double", "dbl").replace("float", "flt") : ""));
    });
    while (cells.length < SIZE) cells.push(el("span", {}));
    grid.replaceChildren(...cells);
    info.innerHTML = message || `<b>${used()}</b> of ${SIZE} bytes used: ${stored.length ? stored.map(([name, n]) => `<code>${escapeHtml(name)}</code> ${n}`).join(" + ") : "nothing stored yet"}.`;
  };
  const buttons = kinds.map(([name, n]) => {
    const b = el("button", { class: "btn ghost sm mono", type: "button" }, `+ ${name}`);
    b.addEventListener("click", () => {
      if (used() + n > SIZE) return render(`A <code>${escapeHtml(name)}</code> needs ${n} byte${n > 1 ? "s" : ""}, but only ${SIZE - used()} are free. Memory is <b>finite</b>.`);
      stored.push([name, n]);
      render();
    });
    return b;
  });
  const undo = el("button", { class: "btn ghost sm", type: "button" }, "Undo");
  const clear = el("button", { class: "btn ghost sm", type: "button" }, "Clear");
  undo.addEventListener("click", () => { stored.pop(); render(); });
  clear.addEventListener("click", () => { stored = []; render(); });
  body.append(hint("Each square is <b>one byte</b> (8 bits) of a tiny 32-byte memory. Add variables and watch it fill up."), el("div", { class: "controls" }, ...buttons), grid, info, el("div", { class: "controls", style: "margin:14px 0 0" }, undo, clear));
  render();
}

// ───────────────────────────── 4. array lab ─────────────────────────────

function arrayLab(body: HTMLElement): void {
  const BASE = 0x100;
  const values = [72, 73, 33, 90, 58, 100];
  const garbage = [32767, -1431650048];
  let n = 3;
  let i = 0;
  const row = el("div", { class: "mem" });
  const info = el("dl", { class: "kv" });
  const avg = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box" });
  const nLabel = el("b", { class: "mono" });
  const iLabel = el("b", { class: "mono" });
  const nSlider = el("input", { type: "range", min: 1, max: 6, value: n, "aria-label": "Array length" });
  const iSlider = el("input", { type: "range", min: 0, max: 4, value: i, "aria-label": "Index" });

  const update = () => {
    nLabel.textContent = String(n);
    iLabel.textContent = String(i);
    [...row.children].forEach((c, k) => c.classList.toggle("on", k === i));
    const inside = i < n;
    const value = inside ? String(values[i]) : `${garbage[i - n]} (garbage!)`;
    info.innerHTML = `<dt>scores[${i}]</dt><dd><b class="${inside ? "" : "bool-f"}">${value}</b></dd><dt>address</dt><dd>0x${BASE.toString(16)} + ${i} × 4 = 0x${(BASE + i * 4).toString(16)}</dd><dt>sizeof(scores)</dt><dd>${n} × 4 = ${n * 4} bytes</dd>`;
    const used = values.slice(0, n);
    const sum = used.reduce((a, b) => a + b, 0);
    avg.innerHTML = `<dt>sum</dt><dd>${used.join(" + ")} = ${sum}</dd><dt>average</dt><dd>${sum} / (float) ${n} = <b>${(sum / n).toFixed(2)}</b></dd>`;
    note.innerHTML = inside
      ? `Valid indexes are <code>0</code> to <code>${n - 1}</code>. The computer finds element ${i} with simple arithmetic: start address + ${i} × the size of an int.`
      : `<b>Out of bounds!</b> The array has ${n} element${n > 1 ? "s" : ""}, so the last valid index is ${n - 1}. C doesn't stop you: it reads whatever bytes happen to be there.`;
  };
  const build = () => {
    i = Math.min(i, n + 1);
    iSlider.max = String(n + 1);
    iSlider.value = String(i);
    row.replaceChildren(
      ...values.slice(0, n).map((v, k) => {
        const input = el("input", { class: "field", type: "text", inputmode: "numeric", value: v, maxlength: 4, "aria-label": `scores[${k}]` });
        input.addEventListener("input", () => {
          values[k] = Math.trunc(Number(input.value)) || 0;
          update();
        });
        return el("div", { class: "mem-cell" }, input, el("span", { class: "k" }, `[${k}]`));
      }),
      cell("?", `[${n}]`, "oob"),
      cell("?", `[${n + 1}]`, "oob"),
    );
    update();
  };
  nSlider.addEventListener("input", () => { n = Number(nSlider.value); build(); });
  iSlider.addEventListener("input", () => { i = Number(iSlider.value); update(); });
  body.append(
    hint("Change the scores, the length <code>N</code> and the index <code>i</code>. Then push <code>i</code> past the end."),
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "N =", nLabel, nSlider), el("label", { class: "ctl" }, "i =", iLabel, iSlider)),
    row,
    el("div", { class: "widget-grid" }, panel("Reading one element", info), panel("Average", avg)),
    note,
  );
  build();
}

// ───────────────────────────── 5. a string in memory ─────────────────────────────

function stringMemory(body: HTMLElement): void {
  let mode = "char";
  const input = textField("HI!", "String", "flex:1 1 180px", 12);
  const row = el("div", { class: "mem" });
  const note = el("div", { class: "explain-box" });
  const render = () => {
    const bytes = bytesOf(input.value);
    const show = (b: number) => (mode === "char" ? (b === 0 ? "\\0" : showByte(b)) : mode === "decimal" ? String(b) : b.toString(2).padStart(8, "0"));
    row.replaceChildren(...[...bytes, 0].map((b, k) => cell(show(b), `s[${k}]`, `${k === bytes.length ? "nul" : ""} ${mode === "binary" ? "tight" : ""}`)));
    const nonAscii = bytes.some((b) => b > 127);
    note.innerHTML = `<code>strlen(s)</code> is <b>${bytes.length}</b>, but the string occupies <b>${bytes.length + 1}</b> byte${bytes.length ? "s" : ""}: one per char, plus the NUL.${nonAscii ? " Characters outside ASCII (é, ї, 😀) take <b>several bytes each</b>, so strlen counts bytes, not letters." : ""}`;
  };
  input.addEventListener("input", render);
  const seg = segmented(["char", "decimal", "binary"].map((v) => ({ value: v, label: v })), mode, (v) => { mode = v; render(); });
  body.append(hint("Type anything (even nothing). The blue box is the NUL that C adds for you."), el("div", { class: "controls" }, el("span", { class: "mono muted" }, "string s ="), input, seg), row, note);
  render();
}

// ───────────────────────────── 6. array of strings ─────────────────────────────

function wordsGrid(body: HTMLElement): void {
  const words = ["HI!", "BYE!"];
  let sel: [number, number] = [1, 0];
  const grid = el("div", {});
  const note = el("div", { class: "explain-box" });
  const render = () => {
    grid.replaceChildren(
      ...words.map((w, i) =>
        el("div", { class: "mem-row" }, el("span", { class: "name" }, `words[${i}]`), el("div", { class: "mem" },
          ...[...bytesOf(w), 0].map((b, j, all) => {
            const on = sel[0] === i && sel[1] === j;
            const c = el("button", { type: "button", class: `mem-cell ${on ? "on" : j === all.length - 1 ? "nul" : ""}`, "aria-label": `words[${i}][${j}]` }, el("span", { class: "v" }, b ? showByte(b) : "\\0"), el("span", { class: "k" }, `[${i}][${j}]`));
            c.addEventListener("click", () => { sel = [i, j]; render(); });
            return c;
          })))),
    );
    const [i, j] = sel;
    const b = [...bytesOf(words[i]), 0][j] ?? 0;
    note.innerHTML = `<code>words[${i}][${j}]</code> means: take string number ${i} (<code>"${escapeHtml(words[i])}"</code>), then its char number ${j}. That's <b>${b ? `'${escapeHtml(showByte(b))}'` : "'\\0'"}</b>, or ${b} in ASCII.`;
  };
  const inputs = words.map((w, i) => {
    const f = textField(w, `words[${i}]`, "width:130px", 8);
    f.addEventListener("input", () => { words[i] = f.value; sel = [i, 0]; render(); });
    return f;
  });
  body.append(hint("Edit the words, then click any box to see how to reach it with two indexes."), el("div", { class: "controls" }, ...inputs), grid, note);
  render();
}

// ───────────────────────────── 7. the cost of strlen in a loop ─────────────────────────────

function strlenCost(body: HTMLElement): void {
  let n = 5;
  const label = el("b", { class: "mono" });
  const slider = el("input", { type: "range", min: 1, max: 100, value: n, "aria-label": "String length" });
  const slow = el("div", {});
  const fast = el("div", {});
  const note = el("div", { class: "explain-box" });
  const render = () => {
    label.textContent = String(n);
    const card = (calls: number, reads: number) => `<div class="big-num">${reads.toLocaleString("en-US")}</div><div class="muted" style="font-size:13px">chars read by ${calls} strlen call${calls > 1 ? "s" : ""}</div>`;
    slow.innerHTML = card(n + 1, (n + 1) ** 2);
    fast.innerHTML = card(1, n + 1);
    note.innerHTML = `The condition is checked ${n + 1} times (${n} laps plus the final false check). Each <code>strlen</code> walks all ${n} chars plus the NUL. Same output, <b>${n + 1}×</b> the counting work.`;
  };
  slider.addEventListener("input", () => { n = Number(slider.value); render(); });
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "string length =", label, slider)),
    el("div", { class: "two-col", style: "margin:0" }, panel("i < strlen(s)", slow), panel("n = strlen(s); i < n", fast)),
    note,
  );
  render();
}

// ───────────────────────────── 8. toupper, char by char ─────────────────────────────

function upperLab(body: HTMLElement): void {
  const input = textField("Hi, max", "Text to uppercase", "flex:1 1 200px", 10);
  const table = el("table", {});
  const out = term();
  const render = () => {
    const bytes = bytesOf(input.value);
    const upper = (b: number) => (b >= 97 && b <= 122 ? b - 32 : b);
    table.innerHTML = "<thead><tr><th>char</th><th>code</th><th>islower?</th><th>bits</th><th>toupper</th></tr></thead>";
    table.append(el("tbody", {}, ...bytes.map((b) => {
      const low = upper(b) !== b;
      return el("tr", {},
        el("td", { class: "mono" }, showByte(b)),
        el("td", { class: "mono" }, b),
        el("td", { class: `mono ${low ? "bool-t" : "bool-f"}` }, low ? "yes" : "no"),
        el("td", {}, bitsView(b.toString(2).padStart(8, "0"), (k) => (k === 2 ? "exp" : ""), true)),
        el("td", { class: "mono" }, low ? `${showByte(upper(b))}  (${b} − 32 = ${upper(b)})` : `${showByte(b)}  (unchanged)`));
    })));
    out.textContent = `Before: ${input.value}\nAfter:  ${new TextDecoder().decode(new Uint8Array(bytes.map(upper)))}`;
  };
  input.addEventListener("input", render);
  body.append(hint("The blue bit is worth <b>32</b>. It is the only difference between a lowercase and an uppercase letter."), el("div", { class: "controls" }, input), el("div", { class: "table-wrap", style: "margin:0 0 14px" }, table), out);
  render();
}

// ───────────────────────────── 9. argc and argv ─────────────────────────────

function argvLab(body: HTMLElement): void {
  const input = textField("./status David", "Command", "flex:1 1 260px", 80);
  const row = el("div", { class: "mem" });
  const out = term();
  const note = el("div", { class: "explain-box" });
  const render = () => {
    const argv = splitArgs(input.value);
    const argc = argv.length;
    row.replaceChildren(...argv.map((a, k) => cell(a, `argv[${k}]`, k === 0 ? "on" : "")), cell("NULL", `argv[${argc}]`, "nul"));
    const ok = argc === 2;
    out.textContent = `$ ${input.value}\n${argc ? (ok ? `Hello, ${argv[1]}` : "Missing command-line argument") : ""}\n$ echo $?\n${ok ? 0 : 1}`;
    note.innerHTML = `<code>argc</code> is <b>${argc}</b>. The program's own name counts as the first argument, <code>argv[0]</code>.${ok ? "" : " status.c wants exactly 2, so it returns 1."}`;
  };
  const presets = ["./status", "./status David", "./status David Malan", './status "David Malan"'].map((p) => {
    const b = el("button", { class: "btn ghost sm mono", type: "button" }, p);
    b.addEventListener("click", () => { input.value = p; render(); });
    return b;
  });
  input.addEventListener("input", render);
  body.append(hint("Type a command. The terminal splits it at the spaces before your program even starts."), el("div", { class: "controls" }, ...presets), el("div", { class: "controls" }, el("span", { class: "mono muted" }, "$"), input), row, out, note);
  render();
}

// ───────────────────────────── 10. Caesar cipher ─────────────────────────────

function caesarWheel(body: HTMLElement): void {
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let key = 3;
  let dir = 1;
  const shift = (text: string, k: number) => text.replace(/[a-z]/gi, (ch) => {
    const moved = ABC[(ABC.indexOf(ch.toUpperCase()) + k + 26) % 26];
    return ch === ch.toUpperCase() ? moved : moved.toLowerCase();
  });
  const input = textField("Hello, world!", "Message", "flex:1 1 220px", 40);
  const label = el("b", { class: "mono" });
  const slider = el("input", { type: "range", min: 0, max: 25, value: key, "aria-label": "Key" });
  const table = el("div", { class: "alphabet" });
  const out = term();
  const all = el("button", { class: "btn ghost sm", type: "button", "aria-pressed": "false" }, "Try all 25 keys");
  let cracking = false;
  const render = () => {
    label.textContent = String(key);
    table.replaceChildren(...[...ABC].map((c) => el("span", {}, el("small", {}, c), shift(c, dir * key))));
    const result = shift(input.value, dir * key);
    const cipher = dir > 0 ? result : input.value;
    out.textContent = cracking
      ? `An attacker sees: ${cipher}\n\n` + Array.from({ length: 25 }, (_, k) => `key ${String(k + 1).padStart(2)}: ${shift(cipher, -(k + 1))}`).join("\n")
      : `${dir > 0 ? "plaintext: " : "ciphertext:"} ${input.value}\n${dir > 0 ? "ciphertext:" : "plaintext: "} ${result}`;
    all.textContent = cracking ? "Hide the attack" : "Try all 25 keys";
    all.setAttribute("aria-pressed", String(cracking));
  };
  input.addEventListener("input", render);
  slider.addEventListener("input", () => { key = Number(slider.value); render(); });
  all.addEventListener("click", () => {
    cracking = !cracking;
    render();
  });
  const seg = segmented([{ value: "1", label: "encrypt" }, { value: "-1", label: "decrypt" }], "1", (v) => {
    input.value = shift(input.value, dir * key); // carry the result over, so you can see it come back
    dir = Number(v);
    render();
  });
  body.append(el("div", { class: "controls" }, seg, el("label", { class: "ctl" }, "key =", label, slider)), el("div", { class: "controls" }, input, all), table, out);
  render();
}

// ───────────────────────────── register ─────────────────────────────

mountWidgets({
  debugger: { title: "A tiny debug50: find the extra brick", build: debuggerDemo },
  foursteps: { title: "The four steps behind make", build: fourSteps },
  ram: { title: "Fill up the memory", build: ramDemo },
  array: { title: "Array lab", build: arrayLab },
  string: { title: "A string, byte by byte", build: stringMemory },
  words: { title: "words[i][j]", build: wordsGrid },
  strlen: { title: "What does strlen in the condition cost?", build: strlenCost },
  upper: { title: "uppercase.c, one char at a time", build: upperLab },
  argv: { title: "From command line to argv", build: argvLab },
  caesar: { title: "Caesar's cipher", build: caesarWheel },
});
