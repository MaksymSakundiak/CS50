/*
 * Week 1 (C): interactive widgets for the lecture page.
 * Each widget is mounted on <div data-widget="name"> in index.html.
 */
import { mountWidgets } from "../assets/ts/site.js";
import { el, segmented, sleep } from "../assets/ts/dom.js";
import { renderCode } from "../assets/ts/runner.js";
import { escapeHtml } from "../assets/ts/highlight.js";
import {
  cPrintf, exactDecimal, floatParts, formatFixed, groupDigits, intBits,
  parseCArgs, renderTerminal, unescapeC, wrapInt,
} from "../assets/ts/numfmt.js";

// ───────────────────────────── shared helpers ─────────────────────────────

/** A read-only code listing whose lines can be highlighted / dimmed. */
class CodeView {
  readonly root: HTMLElement;
  private pre: HTMLElement;
  private lines: HTMLElement[] = [];
  constructor(code: string) {
    this.pre = el("pre");
    this.root = el("div", { class: "code-body" }, this.pre);
    this.set(code);
  }
  set(code: string): void {
    this.lines = renderCode(this.pre, code);
  }
  mark(active: number[] = [], dim: number[] = [], cls = "active"): void {
    this.lines.forEach((l, i) => {
      l.classList.toggle(cls, active.includes(i + 1));
      l.classList.toggle("dim", dim.includes(i + 1));
    });
  }
}

function panel(title: string, ...children: (Node | string)[]): HTMLElement {
  return el("div", { class: "panel" }, el("div", { class: "panel-title" }, title), ...children);
}

function term(text = ""): HTMLPreElement {
  const t = el("pre", { class: "terminal" });
  t.textContent = text;
  return t;
}

function bitsView(bits: string, classify?: (i: number) => string, small = false): HTMLElement {
  const wrap = el("div", { class: small ? "bits small" : "bits" });
  for (let b = 0; b < bits.length; b += 8) {
    const byte = el("div", { class: "byte" });
    for (let i = b; i < Math.min(b + 8, bits.length); i++) {
      const extra = classify ? classify(i) : "";
      byte.appendChild(el("span", { class: `bit ${bits[i] === "1" ? "on" : ""} ${extra}`.trim(), title: `bit ${bits.length - 1 - i}` }, bits[i]));
    }
    wrap.appendChild(byte);
  }
  return wrap;
}

function numberInput(value: string, width = 110, label = ""): HTMLInputElement {
  return el("input", { class: "field", type: "text", value, inputmode: "numeric", style: `width:${width}px`, "aria-label": label });
}

// ───────────────────────────── 1. compile pipeline ─────────────────────────────

function pipeline(body: HTMLElement): void {
  const stages = [
    {
      label: "1 · source code", title: "hello.c",
      content: el("pre", {}, '#include <stdio.h>\n\nint main(void)\n{\n  printf("hello, world\\n");\n}'),
      explain: "You write <b>source code</b>: text a human can read, saved in a file ending in <code>.c</code>. The computer can't run this yet.",
    },
    {
      label: "2 · compiler", title: "$ make hello",
      content: el("pre", { class: "term-mini" }, "$ make hello\nclang -o hello hello.c\n     -lcs50 -lm"),
      explain: "<code>make</code> is a <b>build tool</b>. It works out how to call the <b>compiler</b> (<code>clang</code>), which translates your C code into machine code. You type <code>make hello</code>, not <code>make hello.c</code>.",
    },
    {
      label: "3 · machine code", title: "hello (binary)",
      content: el("pre", {}, "01111111 01000101\n01001100 01000110\n00000010 00000001\n00000001 00000000\n…thousands more"),
      explain: "The result is <b>machine code</b>: 0s and 1s your CPU executes directly. The first four bytes, <code>01111111 01000101 01001100 01000110</code>, spell <code>\\x7f E L F</code>, the signature every Linux program starts with.",
    },
    {
      label: "4 · run it", title: "$ ./hello",
      content: el("pre", { class: "term-mini" }, "$ ./hello\nhello, world\n$"),
      explain: "<code>./hello</code> runs the program named <code>hello</code> in the current folder (<code>.</code> means \"this folder\"). <b>Edit the .c file? Run make again</b>, or you'll be running the old version!",
    },
  ];
  const boxes = stages.map((s) => el("div", { class: "stage" }, el("div", { class: "label" }, s.label), el("div", { class: "title mono" }, s.title), s.content));
  const explain = el("div", { class: "explain-box" });
  let step = 0;
  let playing = false;
  const show = (i: number) => {
    step = (i + stages.length) % stages.length;
    boxes.forEach((b, k) => {
      b.classList.toggle("on", k === step);
      b.classList.toggle("past", k < step);
    });
    explain.innerHTML = stages[step].explain;
  };
  const prev = el("button", { class: "btn ghost sm", type: "button" }, "← Back");
  const next = el("button", { class: "btn sm", type: "button" }, "Next step →");
  const play = el("button", { class: "btn ghost sm", type: "button" }, "▶ Play");
  prev.addEventListener("click", () => show(step - 1));
  next.addEventListener("click", () => show(step + 1));
  play.addEventListener("click", async () => {
    playing = !playing;
    play.textContent = playing ? "❚❚ Pause" : "▶ Play";
    while (playing) {
      await sleep(2600);
      if (playing) show(step + 1);
    }
  });
  boxes.forEach((b, k) => b.addEventListener("click", () => show(k)));
  body.append(el("div", { class: "pipeline" }, ...boxes), explain, el("div", { class: "controls", style: "margin:14px 0 0" }, prev, next, play));
  show(0);
}

// ───────────────────────────── 2. mini terminal ─────────────────────────────

type FsNode = { type: "dir"; children: Map<string, FsNode> } | { type: "file"; content: string; exe?: boolean };

function terminalWidget(body: HTMLElement): void {
  const HOME = "/workspaces/cs50";
  const dir = (entries: [string, FsNode][] = []): FsNode => ({ type: "dir", children: new Map(entries) });
  const file = (content: string, exe = false): FsNode => ({ type: "file", content, exe });
  let root: FsNode;
  let cwd: string[] = [];
  const history: string[] = [];
  let hIndex = 0;
  let pending: ((answer: string) => void) | null = null;
  const ran = new Set<string>();

  const reset = () => {
    root = dir([
      ["hello.c", file('#include <stdio.h>\n\nint main(void)\n{\n    printf("hello, world\\n");\n}')],
      ["mario.c", file('#include <stdio.h>\n\nint main(void)\n{\n    printf("????\\n");\n}')],
      ["notes", dir([["todo.txt", file("finish problem set 1\n")]])],
    ]);
    cwd = [];
    ran.clear();
  };
  reset();

  const screen = term();
  screen.setAttribute("aria-live", "polite");
  const input = el("input", { class: "term-input", spellcheck: "false", autocomplete: "off", autocapitalize: "off", "aria-label": "Terminal command" });
  const promptSpan = el("span", { class: "prompt" });
  const inputLine = el("div", { class: "term-line" }, promptSpan, input);
  const wrapper = el("div", { class: "term-widget" });
  const scrollBox = el("div", { class: "terminal" }, screen, inputLine);
  screen.className = "";
  screen.style.margin = "0";
  screen.style.font = "inherit";
  screen.style.whiteSpace = "pre-wrap";
  wrapper.appendChild(scrollBox);

  const tasks = [
    { text: "List the files in this folder", done: () => ran.has("ls") },
    { text: "Make a new folder called pset1", done: () => resolve(["pset1"])?.type === "dir" },
    { text: "Move hello.c into pset1", done: () => resolve(["pset1", "hello.c"])?.type === "file" && !resolve(["hello.c"]) },
    { text: "Change directory into pset1", done: () => cwd.join("/") === "pset1" },
    { text: "Compile hello.c", done: () => { const n = resolve(["pset1", "hello"]); return n?.type === "file" && Boolean(n.exe); } },
    { text: "Run your program", done: () => ran.has("pset1/hello") },
  ];
  const taskList = el("ul", { class: "tasks" });
  const completed = new Set<number>(); // once a task is done it stays ticked
  const renderTasks = () => {
    tasks.forEach((t, i) => {
      if (t.done()) completed.add(i);
    });
    taskList.replaceChildren(...tasks.map((t, i) => el("li", { class: completed.has(i) ? "done" : "" }, t.text)));
  };

  const pathLabel = () => (cwd.length ? `~/${cwd.join("/")}` : "~");
  const setPrompt = () => {
    promptSpan.textContent = pending ? "" : `${pathLabel()} $ `;
  };

  function resolve(parts: string[]): FsNode | null {
    let node: FsNode = root;
    for (const p of parts) {
      if (node.type !== "dir") return null;
      const next = node.children.get(p);
      if (!next) return null;
      node = next;
    }
    return node;
  }

  /** Turn "a/../b", "~", ".." etc. into an absolute path array. */
  function absolute(path: string): string[] {
    const parts = path.startsWith("~") || path.startsWith("/") ? [] : [...cwd];
    for (const p of path.replace(/^~\/?/, "").replace(/^\/workspaces\/cs50\/?/, "").split("/")) {
      if (!p || p === ".") continue;
      if (p === "..") parts.pop();
      else parts.push(p);
    }
    return parts;
  }

  const print = (text: string, cls = "") => {
    const span = el("span", cls ? { class: cls } : {});
    span.textContent = text + "\n";
    screen.appendChild(span);
  };
  const printHtml = (html: string) => {
    const span = el("span", { html: html + "\n" });
    screen.appendChild(span);
  };

  const commands: Record<string, (args: string[]) => void> = {
    help: () => print("Commands: ls  cd  pwd  mkdir  rmdir  rm  mv  cp  touch  code  cat  make  ./program  clear  echo  reset"),
    pwd: () => print(HOME + (cwd.length ? "/" + cwd.join("/") : "")),
    ls: (args) => {
      ran.add("ls");
      const target = args.find((a) => !a.startsWith("-"));
      const node = target ? resolve(absolute(target)) : resolve(cwd);
      if (!node) return print(`ls: cannot access '${target}': No such file or directory`);
      if (node.type === "file") return print(target ?? "");
      const names = [...node.children.keys()].sort();
      if (!names.length) return;
      printHtml(
        names
          .map((n) => {
            const c = node.children.get(n)!;
            if (c.type === "dir") return `<span class="term-dir">${escapeHtml(n)}/</span>`;
            if (c.exe) return `<span class="term-exe">${escapeHtml(n)}*</span>`;
            return escapeHtml(n);
          })
          .join("  "),
      );
    },
    cd: (args) => {
      if (!args[0] || args[0] === "~") {
        cwd = [];
        return;
      }
      const p = absolute(args[0]);
      const node = resolve(p);
      if (!node) return print(`bash: cd: ${args[0]}: No such file or directory`);
      if (node.type !== "dir") return print(`bash: cd: ${args[0]}: Not a directory`);
      cwd = p;
    },
    mkdir: (args) => {
      if (!args[0]) return print("mkdir: missing operand");
      for (const a of args) {
        const p = absolute(a);
        const parent = resolve(p.slice(0, -1));
        if (!parent || parent.type !== "dir") return print(`mkdir: cannot create directory '${a}': No such file or directory`);
        if (parent.children.has(p[p.length - 1])) return print(`mkdir: cannot create directory '${a}': File exists`);
        parent.children.set(p[p.length - 1], dir());
      }
    },
    rmdir: (args) => {
      if (!args[0]) return print("rmdir: missing operand");
      const p = absolute(args[0]);
      const node = resolve(p);
      const parent = resolve(p.slice(0, -1));
      if (!node || !parent || parent.type !== "dir") return print(`rmdir: failed to remove '${args[0]}': No such file or directory`);
      if (node.type !== "dir") return print(`rmdir: failed to remove '${args[0]}': Not a directory`);
      if (node.children.size) return print(`rmdir: failed to remove '${args[0]}': Directory not empty`);
      parent.children.delete(p[p.length - 1]);
    },
    rm: (args) => {
      const recursive = args.some((a) => /^-\w*r/i.test(a));
      const force = args.some((a) => /^-\w*f/.test(a));
      const target = args.find((a) => !a.startsWith("-"));
      if (!target) return print("rm: missing operand");
      const p = absolute(target);
      const node = resolve(p);
      const parent = resolve(p.slice(0, -1));
      if (!node || !parent || parent.type !== "dir") return print(`rm: cannot remove '${target}': No such file or directory`);
      if (node.type === "dir" && !recursive) return print(`rm: cannot remove '${target}': Is a directory`);
      const doIt = () => parent.children.delete(p[p.length - 1]);
      if (force) return void doIt();
      // CS50's environment asks before deleting (rm is aliased to rm -i)
      print(`rm: remove ${node.type === "dir" ? "directory" : "regular file"} '${target}'? `, "meta");
      screen.lastChild!.textContent = screen.lastChild!.textContent!.replace(/\n$/, "");
      pending = (answer) => {
        print(answer);
        if (/^y(es)?$/i.test(answer.trim())) doIt();
      };
    },
    mv: (args) => {
      const [a, b] = args;
      if (!a || !b) return print("mv: missing file operand");
      const src = absolute(a);
      const node = resolve(src);
      const srcParent = resolve(src.slice(0, -1));
      if (!node || !srcParent || srcParent.type !== "dir") return print(`mv: cannot stat '${a}': No such file or directory`);
      let dst = absolute(b);
      const dstNode = resolve(dst);
      if (dstNode?.type === "dir") dst = [...dst, src[src.length - 1]];
      const dstParent = resolve(dst.slice(0, -1));
      if (!dstParent || dstParent.type !== "dir") return print(`mv: cannot move '${a}' to '${b}': No such file or directory`);
      srcParent.children.delete(src[src.length - 1]);
      dstParent.children.set(dst[dst.length - 1], node);
    },
    cp: (args) => {
      const recursive = args.some((x) => /^-\w*r/i.test(x));
      const [a, b] = args.filter((x) => !x.startsWith("-"));
      if (!a || !b) return print("cp: missing file operand");
      const node = resolve(absolute(a));
      if (!node) return print(`cp: cannot stat '${a}': No such file or directory`);
      if (node.type === "dir" && !recursive) return print(`cp: -r not specified; omitting directory '${a}'`);
      let dst = absolute(b);
      if (resolve(dst)?.type === "dir") dst = [...dst, absolute(a).pop()!];
      const parent = resolve(dst.slice(0, -1));
      if (!parent || parent.type !== "dir") return print(`cp: cannot create '${b}': No such file or directory`);
      const clone = (n: FsNode): FsNode => (n.type === "file" ? { ...n } : dir([...n.children].map(([k, v]) => [k, clone(v)] as [string, FsNode])));
      parent.children.set(dst[dst.length - 1], clone(node));
    },
    touch: (args) => {
      for (const a of args) {
        const p = absolute(a);
        const parent = resolve(p.slice(0, -1));
        if (parent?.type === "dir" && !parent.children.has(p[p.length - 1])) parent.children.set(p[p.length - 1], file(""));
      }
    },
    code: (args) => {
      if (!args[0]) return print("usage: code FILE");
      commands.touch(args);
      print(`(opens ${args[0]} in the editor)`, "meta");
    },
    cat: (args) => {
      const node = args[0] ? resolve(absolute(args[0])) : null;
      if (!node) return print(`cat: ${args[0] ?? ""}: No such file or directory`);
      if (node.type === "dir") return print(`cat: ${args[0]}: Is a directory`);
      print(node.exe ? "\u007fELF\u0002\u0001\u0001 (binary gibberish: this is machine code)" : node.content.replace(/\n$/, ""));
    },
    make: (args) => {
      const name = args[0];
      if (!name) return print("make: *** No targets specified and no makefile found.  Stop.");
      if (name.endsWith(".c")) return print(`make: Nothing to be done for '${name}'.  (Tip: type make ${name.slice(0, -2)} without .c)`);
      const here = resolve(cwd);
      if (here?.type !== "dir" || here.children.get(`${name}.c`)?.type !== "file") return print(`make: *** No rule to make target '${name}'.  Stop.`);
      print(`clang -o ${name} ${name}.c -lcs50 -lm`, "meta");
      here.children.set(name, file("", true));
    },
    clear: () => {
      screen.textContent = "";
    },
    echo: (args) => print(args.join(" ")),
    reset: () => {
      reset();
      completed.clear();
      screen.textContent = "";
      print("Workspace reset. Type help for a list of commands.", "meta");
    },
  };

  const runProgram = (cmd: string) => {
    const p = absolute(cmd.slice(2));
    const node = resolve(p);
    if (!node) return print(`bash: ${cmd}: No such file or directory`);
    if (node.type === "dir") return print(`bash: ${cmd}: Is a directory`);
    if (!node.exe) return print(`bash: ${cmd}: Permission denied   (did you mean make ${p[p.length - 1].replace(/\.c$/, "")}?)`);
    ran.add(p.join("/"));
    const name = p[p.length - 1];
    print(name === "hello" ? "hello, world" : name === "mario" ? "????" : `(${name} runs and exits)`);
  };

  const execute = (line: string) => {
    const shown = el("span", {});
    shown.innerHTML = `<span class="prompt">${escapeHtml(pathLabel())} $ </span>${escapeHtml(line)}\n`;
    screen.appendChild(shown);
    const trimmed = line.trim();
    if (!trimmed) return;
    history.push(trimmed);
    hIndex = history.length;
    const [cmd, ...args] = trimmed.split(/\s+/);
    if (cmd.startsWith("./")) runProgram(cmd);
    else if (commands[cmd]) commands[cmd](args);
    else print(`bash: ${cmd}: command not found`);
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const value = input.value;
      input.value = "";
      if (pending) {
        const cb = pending;
        pending = null;
        cb(value);
      } else {
        execute(value);
      }
      setPrompt();
      renderTasks();
      scrollBox.scrollTop = scrollBox.scrollHeight;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hIndex > 0) input.value = history[--hIndex];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      hIndex = Math.min(history.length, hIndex + 1);
      input.value = history[hIndex] ?? "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const words = input.value.split(" ");
      const last = words[words.length - 1];
      const base = last.includes("/") ? last.slice(0, last.lastIndexOf("/") + 1) : "";
      const node = resolve(absolute(base || "."));
      if (node?.type !== "dir") return;
      const matches = [...node.children.keys()].filter((n) => n.startsWith(last.slice(base.length)));
      if (matches.length === 1) {
        const m = matches[0];
        words[words.length - 1] = base + m + (node.children.get(m)!.type === "dir" ? "/" : "");
        input.value = words.join(" ");
      } else if (matches.length > 1) {
        print(matches.join("  "), "meta");
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      screen.textContent = "";
    } else if (e.key === "c" && e.ctrlKey) {
      e.preventDefault();
      print(`${pathLabel()} $ ${input.value}^C`);
      input.value = "";
      pending = null;
      setPrompt();
    }
  });
  scrollBox.addEventListener("click", () => input.focus());

  const resetBtn = el("button", { class: "btn ghost sm", type: "button" }, "Reset workspace");
  resetBtn.addEventListener("click", () => {
    commands.reset([]);
    setPrompt();
    renderTasks();
  });

  print("Welcome! This is a pretend Linux terminal. Type help, or try the tasks →", "meta");
  setPrompt();
  renderTasks();
  body.append(
    el("p", { class: "hint" }, "Click inside the black box and type commands. ↑/↓ = history, Tab = autocomplete, Ctrl-L = clear."),
    el("div", { class: "widget-grid" }, wrapper, panel("Your tasks", taskList, el("div", { style: "margin-top:14px" }, resetBtn))),
  );
}

// ───────────────────────────── 3. anatomy of hello.c ─────────────────────────────

function anatomy(body: HTMLElement): void {
  const info: Record<string, string> = {
    include: "<b>#include &lt;stdio.h&gt;</b> is a <b>preprocessor directive</b>. Before compiling, the contents of the header file <code>stdio.h</code> (standard input/output) are pasted in. That file <i>declares</i> <code>printf</code>, so the compiler knows it exists.",
    int: "<b>int</b> is the <b>return type</b> of <code>main</code>. When the program ends, main hands an integer back to the operating system: <code>0</code> means success, anything else is an error code. (If you leave out <code>return</code>, main returns 0 automatically.)",
    main: "<b>main</b> is special: it is where every C program starts. The computer looks for a function with exactly this name.",
    void: "<b>(void)</b> means main takes <b>no inputs</b> (no command-line arguments). In Week 2 you'll see <code>int main(int argc, string argv[])</code>.",
    braces: "<b>Curly braces</b> <code>{ }</code> wrap the <b>body</b> of the function, i.e. the statements that run when main is called. Indent everything inside by 4 spaces (style!).",
    printf: "<b>printf</b> = print <i>formatted</i>. A function from stdio.h that prints text to the terminal. The f means it understands format codes like <code>%s</code> and <code>%i</code>.",
    string: '<b>"hello, world\\n"</b> is the <b>argument</b> passed to printf: a string literal, written in <b>double quotes</b>. (A single character uses single quotes: <code>\'A\'</code>.)',
    newline: "<b>\\n</b> is an <b>escape sequence</b> meaning <i>new line</i>. Without it the prompt <code>$</code> would appear on the same line as your output.",
    semi: "<b>;</b> ends a <b>statement</b>, like a period ends a sentence. Forgetting one is the most common first error: <code>error: expected ';' after expression</code>.",
  };
  const P = (part: string, text: string) => `<span class="part" data-part="${part}" tabindex="0">${escapeHtml(text)}</span>`;
  const html =
    `${P("include", "#include <stdio.h>")}\n\n` +
    `${P("int", "int")} ${P("main", "main")}${P("void", "(void)")}\n` +
    `${P("braces", "{")}\n` +
    `    ${P("printf", "printf")}(${P("string", '"hello, world')}${P("newline", "\\n")}${P("string", '"')})${P("semi", ";")}\n` +
    `${P("braces", "}")}`;
  const pre = el("pre", { html });
  const explain = el("div", { class: "explain-box" }, "Hover over (or tap) any underlined piece of the program.");
  const select = (part: string) => {
    pre.querySelectorAll<HTMLElement>(".part").forEach((p) => p.classList.toggle("on", p.dataset.part === part));
    explain.innerHTML = info[part];
  };
  pre.querySelectorAll<HTMLElement>(".part").forEach((p) => {
    const part = p.dataset.part!;
    p.addEventListener("mouseenter", () => select(part));
    p.addEventListener("focus", () => select(part));
    p.addEventListener("click", () => select(part));
  });
  body.append(el("div", { class: "anatomy" }, pre), explain);
}

// ───────────────────────────── 4. printf playground ─────────────────────────────

function printfPlayground(body: HTMLElement): void {
  const presets: [string, string, string][] = [
    ["hello, %s\\n", '"David"', "%s"],
    ["%i + %i = %i\\n", "1, 2, 3", "%i"],
    ["%.2f\\n", "3.14159", "%.2f"],
    ["[%5i] [%-5i] [%05i]\\n", "42, 42, 42", "width"],
    ["%c%c%c\\n", "'C', 'S', 53", "%c"],
    ["%li\\n", "5000000000", "%li"],
    ['She said \\"hi\\"\\tC:\\\\cs50\\n', "", "escapes"],
    ["Loading...\\rDone!     \\n", "", "\\r"],
    ["50%% off\\n", "", "%%"],
    ["hello, world", "", "no \\n"],
    ["%i\\n", "3.75", "bug!"],
  ];
  const fmt = el("input", { class: "field", type: "text", style: "flex:1 1 260px", "aria-label": "Format string", spellcheck: "false" });
  const args = el("input", { class: "field", type: "text", style: "flex:1 1 160px", "aria-label": "Arguments", spellcheck: "false", placeholder: "arguments, e.g. 1, 2.5, 'c', \"text\"" });
  const line = new CodeView("");
  const out = term();
  const warn = el("div", { class: "explain-box" });

  const update = () => {
    const a = args.value.trim();
    line.set(`printf("${fmt.value}"${a ? ", " + a : ""});`);
    const u = unescapeC(fmt.value);
    const parsed = parseCArgs(a);
    const warnings = [...u.warnings];
    let text = "";
    if (parsed.error) {
      warnings.push(parsed.error);
    } else {
      const r = cPrintf(u.text, parsed.args);
      text = r.text;
      warnings.push(...r.warnings);
    }
    const screen = renderTerminal(text);
    out.innerHTML = `<span class="prompt">$ </span>./program\n${escapeHtml(screen)}<span class="prompt">$ </span><span class="cursor"></span>`;
    warn.innerHTML = warnings.length
      ? warnings.map((w) => `<span class="tag warn">warning</span> ${escapeHtml(w)}`).join("<br>")
      : "No warnings. Notice how <code>\\n</code> moves the final <code>$</code> prompt onto its own line.";
  };
  const presetBar = el("div", { class: "controls" }, el("span", { class: "muted", style: "font-size:13px" }, "Try:"));
  for (const [f, a, label] of presets) {
    const b = el("button", { class: "btn ghost sm mono", type: "button" }, label);
    b.addEventListener("click", () => {
      fmt.value = f;
      args.value = a;
      update();
    });
    presetBar.appendChild(b);
  }
  fmt.value = presets[0][0];
  args.value = presets[0][1];
  fmt.addEventListener("input", update);
  args.addEventListener("input", update);
  body.append(
    presetBar,
    el("div", { class: "controls" }, el("span", { class: "mono muted" }, 'printf("'), fmt, el("span", { class: "mono muted" }, '",'), args, el("span", { class: "mono muted" }, ");")),
    line.root,
    el("div", { style: "height:12px" }),
    out,
    warn,
  );
  update();
}

// ───────────────────────────── 5. bits & types ─────────────────────────────

function typeBits(body: HTMLElement): void {
  const types = {
    bool: { bytes: 1, range: "false (0) or true (1)", fmt: "%i", sample: "true" },
    char: { bytes: 1, range: "−128 to 127 (one ASCII character)", fmt: "%c", sample: "A" },
    int: { bytes: 4, range: "−2,147,483,648 to 2,147,483,647", fmt: "%i", sample: "50" },
    long: { bytes: 8, range: "−9,223,372,036,854,775,808 to 9,223,372,036,854,775,807", fmt: "%li", sample: "50" },
    float: { bytes: 4, range: "±3.4 × 10³⁸, about 7 significant digits", fmt: "%f", sample: "0.1" },
    double: { bytes: 8, range: "±1.8 × 10³⁰⁸, about 15–16 significant digits", fmt: "%f", sample: "0.1" },
  } as const;
  type T = keyof typeof types;
  let current: T = "int";
  const value = el("input", { class: "field", type: "text", style: "width:200px", "aria-label": "Value" });
  const info = el("dl", { class: "kv" });
  const bitsBox = el("div");
  const note = el("div", { class: "explain-box" });

  const update = () => {
    const t = types[current];
    const raw = value.value.trim();
    let bits = "";
    let stored = "";
    let msg = "";
    let classify: ((i: number) => string) | undefined;
    try {
      if (current === "bool") {
        const v = /^(true|1)$/i.test(raw) ? 1n : /^(false|0)$/i.test(raw) ? 0n : null;
        if (v === null) throw new Error("Type true or false.");
        bits = intBits(v, 8);
        stored = v ? "true" : "false";
        msg = "A bool only needs 1 bit, but the smallest thing a computer can address is 1 byte (8 bits). (bool comes from <code>stdbool.h</code>; cs50.h includes it for you.)";
      } else if (current === "char") {
        const ch = raw.replace(/^'(.*)'$/, "$1");
        let code: number;
        if (/^-?\d+$/.test(ch) && ch.length > 1) code = Number(ch);
        else if (ch.length === 1) code = ch.charCodeAt(0);
        else throw new Error("Type a single character (or its number).");
        if (code > 255) throw new Error("That character isn't ASCII, so it doesn't fit in one char.");
        bits = intBits(BigInt(code), 8);
        stored = `'${String.fromCharCode(code & 0xff)}' = ${code}`;
        msg = `A <b>char</b> is really a small number. <code>'${escapeHtml(String.fromCharCode(code & 0xff))}'</code> is stored as <b>${code}</b> (its ASCII code). <code>printf("%i", c)</code> would print the number, <code>%c</code> the character.`;
      } else if (current === "int" || current === "long") {
        if (!/^[-+]?\d+$/.test(raw)) throw new Error("Type a whole number.");
        const n = BigInt(raw);
        const w = t.bytes * 8;
        const wrapped = wrapInt(n, w, true);
        bits = intBits(wrapped, w);
        stored = groupDigits(wrapped.toString());
        classify = (i) => (i === 0 ? "sign" : "");
        msg = wrapped === n
          ? `The leftmost bit is the <b>sign bit</b> (red). Negative numbers use <b>two's complement</b>: try −1 (all ones!).`
          : `<span class="tag bad">overflow</span> ${groupDigits(raw)} doesn't fit in ${w} bits, so only the lowest ${w} bits survive and C sees <b>${groupDigits(wrapped.toString())}</b>.`;
      } else {
        const x = Number(raw);
        if (!raw || Number.isNaN(x)) throw new Error("Type a number like 0.1 or 3.5.");
        const p = floatParts(x, current);
        bits = p.sign + p.exponent + p.mantissa;
        const expEnd = 1 + p.exponent.length;
        classify = (i) => (i === 0 ? "sign" : i < expEnd ? "exp" : "man");
        const exact = exactDecimal(current === "float" ? Math.fround(x) : x);
        stored = exact.length > 60 ? exact.slice(0, 60) + "…" : exact;
        msg = `Stored in scientific notation, in binary: <b>sign</b> (red) · <b>exponent</b> (blue) · <b>mantissa</b> (black). ${exact === raw.replace(/^\+/, "") ? "This value is stored exactly." : "This value <b>can't be stored exactly</b>, so C keeps the closest number it can."}`;
      }
      info.innerHTML = `<dt>size</dt><dd>${t.bytes} byte${t.bytes > 1 ? "s" : ""} = ${t.bytes * 8} bits</dd><dt>range</dt><dd>${t.range}</dd><dt>printf</dt><dd>${t.fmt}</dd><dt>stored</dt><dd>${escapeHtml(stored)}</dd>`;
      bitsBox.replaceChildren(bitsView(bits, classify, t.bytes === 8));
      if (current === "float" || current === "double") {
        bitsBox.appendChild(el("div", { class: "legend" }, el("span", { html: '<i style="background:var(--red)"></i>sign' }), el("span", { html: '<i style="background:var(--blue)"></i>exponent' }), el("span", { html: '<i style="background:var(--ink)"></i>mantissa (fraction)' })));
      }
      note.innerHTML = msg;
    } catch (e) {
      note.innerHTML = `<span class="tag warn">hmm</span> ${(e as Error).message}`;
    }
  };
  const seg = segmented(
    (Object.keys(types) as T[]).map((k) => ({ value: k, label: k })),
    current,
    (v) => {
      current = v as T;
      value.value = types[current].sample;
      update();
    },
  );
  value.value = types[current].sample;
  value.addEventListener("input", update);
  body.append(el("div", { class: "controls" }, seg, value), el("div", { class: "widget-grid" }, bitsBox, panel("About this type", info)), note);
  update();
}

// ───────────────────────────── 6. if / else if / else explorer ─────────────────────────────

function branchCompare(body: HTMLElement): void {
  const chain = `int x = get_int("What's x? ");
int y = get_int("What's y? ");

if (x < y)
{
    printf("x is less than y\\n");
}
else if (x > y)
{
    printf("x is greater than y\\n");
}
else
{
    printf("x is equal to y\\n");
}`;
  const three = chain.replace("else if (x > y)", "if (x > y)").replace("else\n{", "if (x == y)\n{");
  let version: "chain" | "three" = "chain";
  const x = numberInput("1", 80, "x");
  const y = numberInput("2", 80, "y");
  const view = new CodeView(chain);
  const out = term();
  const evals = el("div", { class: "kv" });
  const counter = el("div", { class: "explain-box" });

  const update = () => {
    const a = Number(x.value) || 0;
    const b = Number(y.value) || 0;
    const checks: [number, string, boolean][] = [];
    const run: number[] = [1, 2];
    let output = "";
    if (version === "chain") {
      checks.push([4, `x < y  →  ${a} < ${b}`, a < b]);
      if (a < b) { run.push(6); output = "x is less than y"; }
      else {
        checks.push([8, `x > y  →  ${a} > ${b}`, a > b]);
        if (a > b) { run.push(10); output = "x is greater than y"; }
        else { run.push(12, 14); output = "x is equal to y"; }
      }
    } else {
      checks.push([4, `x < y  →  ${a} < ${b}`, a < b], [8, `x > y  →  ${a} > ${b}`, a > b], [12, `x == y  →  ${a} == ${b}`, a === b]);
      if (a < b) { run.push(6); output = "x is less than y"; }
      if (a > b) { run.push(10); output = "x is greater than y"; }
      if (a === b) { run.push(14); output = "x is equal to y"; }
    }
    const active = [...run, ...checks.map((c) => c[0])];
    const all = Array.from({ length: 15 }, (_, i) => i + 1);
    view.mark(active, all.filter((l) => !active.includes(l) && ![3, 5, 7, 9, 11, 13, 15].includes(l)));
    out.innerHTML = `What's x? ${a}\nWhat's y? ${b}\n${output}\n<span class="prompt">$ </span>`;
    evals.innerHTML = checks.map(([, e, r]) => `<dt>line</dt><dd>${escapeHtml(e)}  →  <b class="${r ? "bool-t" : "bool-f"}">${r}</b></dd>`).join("");
    counter.innerHTML = version === "chain"
      ? `<b>${checks.length}</b> comparison${checks.length > 1 ? "s" : ""} made. With <code>else if</code>, C stops checking as soon as one condition is true, and the final <code>else</code> needs no question at all.`
      : `<b>3</b> comparisons made, <b>every time</b>, even when the answer was already known. The output is the same, but the design is worse.`;
  };
  const seg = segmented([{ value: "chain", label: "if / else if / else" }, { value: "three", label: "three separate ifs" }], version, (v) => {
    version = v as typeof version;
    view.set(version === "chain" ? chain : three);
    update();
  });
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "x =", x), el("label", { class: "ctl" }, "y =", y), el("span", { class: "spacer" }), seg),
    el("div", { class: "widget-grid" }, view.root, el("div", { style: "display:grid;gap:12px" }, panel("Conditions evaluated", evals), panel("Output", out))),
    counter,
  );
  update();
}

// ───────────────────────────── 7. logical operators lab ─────────────────────────────

function logicLab(body: HTMLElement): void {
  // Part A: agree.c with short-circuit evaluation
  const code = `char c = get_char("Do you agree? ");

if (c == 'y' || c == 'Y')
{
    printf("Agreed.\\n");
}
else if (c == 'n' || c == 'N')
{
    printf("Not agreed.\\n");
}`;
  const view = new CodeView(code);
  const input = el("input", { class: "field", type: "text", maxlength: 1, value: "Y", style: "width:56px;text-align:center", "aria-label": "Character typed" });
  const trace = el("div", { class: "kv" });
  const out = term();
  const updateA = () => {
    const c = input.value || " ";
    const steps: string[] = [];
    let line = 0;
    const test = (lit: string) => {
      const r = c === lit;
      steps.push(`<dt>c == '${lit}'</dt><dd><b class="${r ? "bool-t" : "bool-f"}">${r}</b></dd>`);
      return r;
    };
    let output = "";
    if (test("y") || test("Y")) { line = 5; output = "Agreed."; }
    else if (test("n") || test("N")) { line = 9; output = "Not agreed."; }
    const conds = [3, ...(line === 5 ? [] : [7])];
    view.mark(line ? [line, ...conds] : conds);
    const skipped = 4 - steps.length;
    trace.innerHTML = steps.join("") + (skipped > 0 ? `<dt class="muted">never run</dt><dd class="muted">${skipped} comparison${skipped > 1 ? "s" : ""} (short-circuit + else if)</dd>` : "");
    out.innerHTML = `Do you agree? ${escapeHtml(c)}\n${output}${output ? "\n" : ""}<span class="prompt">$ </span>`;
  };
  input.addEventListener("input", updateA);

  // Part B: truth tables
  let A = true;
  let B = false;
  const tA = el("button", { class: "btn sm toggle-bool", type: "button" });
  const tB = el("button", { class: "btn sm toggle-bool", type: "button" });
  const results = el("div", { class: "kv", style: "font-size:14px" });
  const table = el("table", { class: "truth" });
  const updateB = () => {
    tA.textContent = `A = ${A}`;
    tB.textContent = `B = ${B}`;
    tA.className = `btn sm toggle-bool ${A ? "" : "ghost"}`;
    tB.className = `btn sm toggle-bool ${B ? "" : "ghost"}`;
    const b = (v: boolean) => `<b class="${v ? "bool-t" : "bool-f"}">${v}</b>`;
    results.innerHTML = `<dt>A &amp;&amp; B</dt><dd>${b(A && B)}   both must be true</dd><dt>A || B</dt><dd>${b(A || B)}   at least one is true</dd><dt>!A</dt><dd>${b(!A)}   flips the value</dd>`;
    const rows = [[true, true], [true, false], [false, true], [false, false]];
    table.innerHTML = `<thead><tr><th>A</th><th>B</th><th>A &amp;&amp; B</th><th>A || B</th></tr></thead><tbody>${rows
      .map(([x, y]) => `<tr class="${x === A && y === B ? "cur" : ""}"><td>${b(x)}</td><td>${b(y)}</td><td>${b(x && y)}</td><td>${b(x || y)}</td></tr>`)
      .join("")}</tbody>`;
  };
  tA.addEventListener("click", () => { A = !A; updateB(); });
  tB.addEventListener("click", () => { B = !B; updateB(); });

  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "The user types:", input), el("span", { class: "muted", style: "font-size:13px" }, "try y, Y, n, N, or x")),
    el("div", { class: "widget-grid" }, view.root, el("div", { style: "display:grid;gap:12px" }, panel("Evaluation (left to right)", trace), panel("Output", out))),
    el("hr", { style: "margin:22px 0" }),
    el("div", { class: "controls" }, tA, tB, el("span", { class: "muted", style: "font-size:13px" }, "click to flip")),
    el("div", { class: "widget-grid" }, el("div", { class: "table-wrap", style: "margin:0" }, table), panel("Results", results)),
  );
  updateA();
  updateB();
}

// ───────────────────────────── 8. loop tracer ─────────────────────────────

interface Step { line: number; i: number | null; note: string; out?: string; cond?: boolean; scope: "none" | "live" | "gone" }

const LOOPS = {
  for: {
    code: `for (int i = 0; i < n; i++)
{
    printf("meow\\n");
}
printf("done\\n");`,
    trace(n: number): Step[] {
      const s: Step[] = [{ line: 1, i: 0, note: "<b>Initialization</b>: <code>int i = 0</code> runs exactly once, before anything else.", scope: "live" }];
      let i = 0;
      for (;;) {
        const c = i < n;
        s.push({ line: 1, i, note: `<b>Condition</b>: <code>i &lt; n</code> → ${i} &lt; ${n} → <b>${c}</b>${c ? "" : ", so the loop ends"}`, cond: c, scope: "live" });
        if (!c) break;
        s.push({ line: 3, i, note: "<b>Body</b> runs: print meow.", out: "meow\n", scope: "live" });
        i++;
        s.push({ line: 1, i, note: `<b>Update</b>: <code>i++</code> → i is now ${i}. Then back to the condition.`, scope: "live" });
      }
      s.push({ line: 5, i: null, note: "After the loop. <code>i</code> was declared <i>inside</i> the for, so it's <b>out of scope</b> now: using it here would be a compile error.", out: "done\n", scope: "gone" });
      return s;
    },
  },
  while: {
    code: `int i = 0;
while (i < n)
{
    printf("meow\\n");
    i++;
}
printf("done\\n");`,
    trace(n: number): Step[] {
      const s: Step[] = [{ line: 1, i: 0, note: "Declare <code>i</code> <i>before</i> the loop and set it to 0.", scope: "live" }];
      let i = 0;
      for (;;) {
        const c = i < n;
        s.push({ line: 2, i, note: `<b>Check first</b>: <code>i &lt; n</code> → ${i} &lt; ${n} → <b>${c}</b>`, cond: c, scope: "live" });
        if (!c) break;
        s.push({ line: 4, i, note: "Body: print meow.", out: "meow\n", scope: "live" });
        i++;
        s.push({ line: 5, i, note: `<code>i++</code> → ${i}. Forget this line and the loop runs forever!`, scope: "live" });
      }
      s.push({ line: 7, i, note: `After the loop <code>i</code> still exists (it was declared outside), and equals ${i}.`, out: "done\n", scope: "live" });
      return s;
    },
  },
  "do-while": {
    code: `int i = 0;
do
{
    printf("meow\\n");
    i++;
}
while (i < n);
printf("done\\n");`,
    trace(n: number): Step[] {
      const s: Step[] = [{ line: 1, i: 0, note: "Declare <code>i</code> and set it to 0.", scope: "live" }];
      let i = 0;
      s.push({ line: 2, i, note: "<b>do</b>: jump straight into the body, <b>no check yet</b>.", scope: "live" });
      for (;;) {
        s.push({ line: 4, i, note: "Body: print meow.", out: "meow\n", scope: "live" });
        i++;
        s.push({ line: 5, i, note: `<code>i++</code> → ${i}`, scope: "live" });
        const c = i < n;
        s.push({ line: 7, i, note: `<b>Check at the bottom</b>: <code>i &lt; n</code> → ${i} &lt; ${n} → <b>${c}</b>`, cond: c, scope: "live" });
        if (!c) break;
      }
      s.push({ line: 8, i, note: n === 0 ? "With n = 0 the body <b>still ran once</b>. That's the point of do-while, and why it's perfect for \"ask until the input is valid\"." : "Done.", out: "done\n", scope: "live" });
      return s;
    },
  },
} as const;

function loopTracer(body: HTMLElement): void {
  let kind: keyof typeof LOOPS = "for";
  let n = 3;
  let steps: Step[] = [];
  let k = 0;
  let playing = false;
  const view = new CodeView(LOOPS[kind].code);
  const vars = el("dl", { class: "kv" });
  const out = term();
  const note = el("div", { class: "explain-box" });
  const counter = el("span", { class: "mono muted", style: "font-size:12.5px" });
  const nLabel = el("b", { class: "mono" }, String(n));
  const slider = el("input", { type: "range", min: 0, max: 5, value: n, "aria-label": "n" });
  const stepBtn = el("button", { class: "btn sm", type: "button" }, "Step ›");
  const playBtn = el("button", { class: "btn ghost sm", type: "button" }, "▶ Play");
  const resetBtn = el("button", { class: "btn ghost sm", type: "button" }, "↺ Reset");

  const render = () => {
    const s = steps[k];
    view.mark(s ? [s.line] : []);
    const printed = steps.slice(0, k + 1).map((x) => x.out ?? "").join("");
    out.innerHTML = escapeHtml(printed) + (k >= steps.length - 1 ? '<span class="prompt">$ </span>' : '<span class="cursor"></span>');
    const iText = !s ? "–" : s.scope === "gone" ? '<span class="muted">out of scope</span>' : String(s.i);
    vars.innerHTML = `<dt>n</dt><dd>${n}</dd><dt>i</dt><dd>${iText}</dd><dt>condition</dt><dd>${s?.cond === undefined ? "–" : `<b class="${s.cond ? "bool-t" : "bool-f"}">${s.cond}</b>`}</dd>`;
    note.innerHTML = s?.note ?? "";
    counter.textContent = `step ${k + 1} / ${steps.length}`;
    stepBtn.disabled = k >= steps.length - 1;
  };
  const restart = () => {
    steps = LOOPS[kind].trace(n);
    k = 0;
    render();
  };
  stepBtn.addEventListener("click", () => {
    if (k < steps.length - 1) k++;
    render();
  });
  resetBtn.addEventListener("click", () => {
    playing = false;
    playBtn.textContent = "▶ Play";
    restart();
  });
  playBtn.addEventListener("click", async () => {
    playing = !playing;
    playBtn.textContent = playing ? "❚❚ Pause" : "▶ Play";
    if (playing && k >= steps.length - 1) restart();
    while (playing && k < steps.length - 1) {
      await sleep(900);
      if (!playing) break;
      k++;
      render();
    }
    playing = false;
    playBtn.textContent = "▶ Play";
  });
  slider.addEventListener("input", () => {
    n = Number(slider.value);
    nLabel.textContent = String(n);
    restart();
  });
  const seg = segmented(
    (Object.keys(LOOPS) as (keyof typeof LOOPS)[]).map((v) => ({ value: v, label: v })),
    kind,
    (v) => {
      kind = v as keyof typeof LOOPS;
      view.set(LOOPS[kind].code);
      restart();
    },
  );
  body.append(
    el("div", { class: "controls" }, seg, el("label", { class: "ctl" }, "n =", nLabel, slider)),
    el("div", { class: "widget-grid" }, view.root, el("div", { style: "display:grid;gap:12px" }, panel("Variables", vars), panel("Output", out))),
    note,
    el("div", { class: "controls", style: "margin:14px 0 0" }, stepBtn, playBtn, resetBtn, el("span", { class: "spacer" }), counter),
  );
  restart();
}

// ───────────────────────────── 9. Mario grid builder ─────────────────────────────

function marioBuilder(body: HTMLElement): void {
  const shapes = {
    row: { code: `for (int i = 0; i < n; i++)\n{\n    printf("?");\n}\nprintf("\\n");`, label: "row of ?" },
    column: { code: `for (int i = 0; i < n; i++)\n{\n    printf("#\\n");\n}`, label: "column of #" },
    grid: { code: `for (int i = 0; i < n; i++)\n{\n    for (int j = 0; j < n; j++)\n    {\n        printf("#");\n    }\n    printf("\\n");\n}`, label: "n × n grid" },
  } as const;
  type S = keyof typeof shapes;
  let shape: S = "grid";
  let n = 3;
  let token = 0;
  const view = new CodeView(shapes[shape].code);
  const grid = el("div", { class: "mario-grid" });
  const out = term();
  const ij = el("div", { class: "ij" });
  const nLabel = el("b", { class: "mono" }, String(n));
  const slider = el("input", { type: "range", min: 1, max: 8, value: n, "aria-label": "n" });
  const build = el("button", { class: "btn sm", type: "button" }, "▶ Build it step by step");

  const dims = () => (shape === "row" ? [1, n] : shape === "column" ? [n, 1] : [n, n]);
  const cellsFor = () => {
    const [rows, cols] = dims();
    grid.style.gridTemplateColumns = `repeat(${cols}, 30px)`;
    const cells: HTMLElement[][] = [];
    grid.replaceChildren();
    for (let r = 0; r < rows; r++) {
      cells.push([]);
      for (let c = 0; c < cols; c++) {
        const cell = el("div", { class: "cell" }, shape === "row" ? "?" : "");
        grid.appendChild(cell);
        cells[r].push(cell);
      }
    }
    return cells;
  };
  const fill = (cell: HTMLElement) => cell.classList.add(shape === "row" ? "q" : "brick");
  const finalText = () => (shape === "row" ? "?".repeat(n) + "\n" : shape === "column" ? "#\n".repeat(n) : ("#".repeat(n) + "\n").repeat(n));

  const instant = () => {
    token++;
    const cells = cellsFor();
    cells.flat().forEach(fill);
    out.textContent = finalText();
    view.mark([]);
    ij.textContent = "";
  };

  const animate = async () => {
    const my = ++token;
    const cells = cellsFor();
    let text = "";
    const step = async (line: number, label: string, cell?: HTMLElement, add = "") => {
      if (my !== token) throw new Error("cancelled");
      view.mark([line]);
      grid.querySelectorAll(".cur").forEach((c) => c.classList.remove("cur"));
      if (cell) {
        fill(cell);
        cell.classList.add("cur");
      }
      text += add;
      out.textContent = text;
      ij.textContent = label;
      await sleep(n > 5 ? 160 : 380);
    };
    try {
      if (shape === "row") {
        for (let i = 0; i < n; i++) await step(3, `i = ${i}`, cells[0][i], "?");
        await step(5, "after the loop: one \\n ends the row", undefined, "\n");
      } else if (shape === "column") {
        for (let i = 0; i < n; i++) await step(3, `i = ${i}`, cells[i][0], "#\n");
      } else {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) await step(5, `row i = ${i}, column j = ${j}`, cells[i][j], "#");
          await step(7, `row i = ${i} finished → print \\n`, undefined, "\n");
        }
      }
      view.mark([]);
      grid.querySelectorAll(".cur").forEach((c) => c.classList.remove("cur"));
      ij.textContent = shape === "grid" ? `${n} rows × ${n} columns = ${n * n} prints of #` : "";
    } catch {
      /* a newer build started */
    }
  };

  build.addEventListener("click", animate);
  slider.addEventListener("input", () => {
    n = Number(slider.value);
    nLabel.textContent = String(n);
    instant();
  });
  const seg = segmented(
    (Object.keys(shapes) as S[]).map((v) => ({ value: v, label: shapes[v].label })),
    shape,
    (v) => {
      shape = v as S;
      view.set(shapes[shape].code);
      instant();
    },
  );
  body.append(
    el("div", { class: "controls" }, seg, el("label", { class: "ctl" }, "n =", nLabel, slider)),
    el("div", { class: "widget-grid" }, view.root, el("div", { style: "display:grid;gap:12px" }, el("div", { class: "mario-stage" }, grid), ij, panel("Terminal output", out))),
    el("div", { class: "controls", style: "margin:14px 0 0" }, build),
  );
  instant();
}

// ───────────────────────────── 10. division & casting lab ─────────────────────────────

function divisionLab(body: HTMLElement): void {
  const x = numberInput("7", 90, "x");
  const y = numberInput("2", 90, "y");
  const table = el("table");
  const note = el("div", { class: "explain-box" });
  const update = () => {
    if (!/^[-+]?\d+$/.test(x.value.trim()) || !/^[-+]?\d+$/.test(y.value.trim())) {
      note.innerHTML = '<span class="tag warn">hmm</span> x and y are ints here, so type whole numbers.';
      return;
    }
    const a = Number(x.value);
    const b = Number(y.value);
    const f = Math.fround;
    const intDiv = b === 0 ? null : Math.trunc(a / b);
    const rem = b === 0 ? null : a % b;
    const rows: [string, string, string, string][] = [
      ["x / y", "int", intDiv === null ? "✕ crash" : String(intDiv), intDiv === null ? "Floating point exception (core dumped)" : "decimals thrown away (truncated)"],
      ["x % y", "int", rem === null ? "✕ crash" : String(rem === 0 ? 0 : rem), "the remainder"],
      ["(float) x / y", "float", formatFixed(f(f(a) / f(b)), 6), formatFixed(f(f(a) / f(b)), 20)],
      ["(float) (x / y)", "float", intDiv === null ? "✕ crash" : formatFixed(intDiv, 6), "cast happens too late!"],
      ["(double) x / y", "double", formatFixed(a / b, 6), formatFixed(a / b, 20)],
    ];
    table.innerHTML = `<thead><tr><th>expression</th><th>type</th><th>printf %i / %f</th><th>more digits / note</th></tr></thead><tbody>${rows
      .map(([e, t, v, n2]) => `<tr><td><code>${escapeHtml(e)}</code></td><td class="mono">${t}</td><td class="mono"><b>${escapeHtml(v)}</b></td><td class="mono" style="font-size:12.5px">${escapeHtml(n2)}</td></tr>`)
      .join("")}</tbody>`;
    if (b === 0) {
      note.innerHTML = "Dividing an <b>int</b> by zero crashes the program. With floats you get <code>inf</code> or <code>nan</code> (\"not a number\") instead.";
    } else if (intDiv !== null && intDiv !== a / b) {
      note.innerHTML = `${a} ÷ ${b} is really ${a / b}, but <code>int / int</code> gives an <code>int</code>: the <b>.${String(Math.abs(a / b)).split(".")[1] ?? ""}</b> is discarded (truncated toward zero${a * b < 0 ? `, so it's ${intDiv}, not ${intDiv - 1}` : ""}). Cast <i>one</i> side to float <b>before</b> dividing to keep the decimals.`;
    } else {
      note.innerHTML = `${b} divides ${a} evenly, so nothing is lost. Try 7 and 2, or 1 and 3.`;
    }
  };
  x.addEventListener("input", update);
  y.addEventListener("input", update);
  body.append(
    el("div", { class: "controls" }, el("span", { class: "mono muted" }, "int x ="), x, el("span", { class: "mono muted" }, "; int y ="), y, el("span", { class: "mono muted" }, ";")),
    el("div", { class: "table-wrap", style: "margin:0" }, table),
    note,
  );
  update();
}

// ───────────────────────────── 11. integer overflow simulator ─────────────────────────────

function overflowSim(body: HTMLElement): void {
  const types = {
    int: { bits: 32, signed: true, fmt: "%i" },
    "unsigned int": { bits: 32, signed: false, fmt: "%u" },
    long: { bits: 64, signed: true, fmt: "%li" },
    "unsigned char": { bits: 8, signed: false, fmt: "%i" },
  } as const;
  type T = keyof typeof types;
  let t: T = "int";
  let truth = 1n;
  let doublings = 0;
  let log: string[] = [];
  const big = el("div", { class: "big-num" });
  const status = el("div");
  const bitsBox = el("div");
  const facts = el("dl", { class: "kv" });
  const ledger = term();
  ledger.classList.add("ledger");
  ledger.style.maxHeight = "190px";
  const doubleBtn = el("button", { class: "btn", type: "button" }, "Double it (y)");
  const plusBtn = el("button", { class: "btn ghost", type: "button" }, "+ 1");
  const skipBtn = el("button", { class: "btn ghost", type: "button" }, "Skip ahead");
  const resetBtn = el("button", { class: "btn ghost", type: "button" }, "↺ Reset");

  const render = () => {
    const spec = types[t];
    const stored = wrapInt(truth, spec.bits, spec.signed);
    const max = spec.signed ? (1n << BigInt(spec.bits - 1)) - 1n : (1n << BigInt(spec.bits)) - 1n;
    big.textContent = `$${groupDigits(stored.toString())}`;
    const overflowed = stored !== truth;
    status.innerHTML = overflowed
      ? `<span class="tag bad">overflow</span> The real answer is <b class="mono">${groupDigits(truth.toString())}</b>, but it needs more than ${spec.bits} bits. The extra bits are lost${spec.signed && stored < 0n ? " and the sign bit flipped, so the number went <b>negative</b>" : stored === 0n ? ", leaving <b>zero</b>" : ""}.`
      : `<span class="tag good">ok</span> Fits: the max ${t} is <span class="mono">${groupDigits(max.toString())}</span>.`;
    bitsBox.replaceChildren(bitsView(intBits(stored, spec.bits), spec.signed ? (i) => (i === 0 ? "sign" : "") : undefined, spec.bits > 32));
    facts.innerHTML = `<dt>type</dt><dd>${t} (${spec.bits} bits${spec.signed ? ", signed" : ", unsigned"})</dd><dt>printf</dt><dd>${spec.fmt} → ${stored.toString()}</dd><dt>doublings</dt><dd>${doublings}</dd>`;
    ledger.innerHTML = log.slice(-60).join("") + `Here's $${stored.toString()}. Double it or give it to the next person? <span class="cursor"></span>`;
    ledger.scrollTop = ledger.scrollHeight;
  };
  const say = (answer: string) => {
    const spec = types[t];
    log.push(`Here's $${wrapInt(truth, spec.bits, spec.signed).toString()}. Double it or give it to the next person? ${answer}\n`);
  };
  doubleBtn.addEventListener("click", () => {
    say("y");
    truth = wrapInt(truth, types[t].bits, types[t].signed) * 2n;
    doublings++;
    render();
  });
  plusBtn.addEventListener("click", () => {
    log.push("(+1)\n");
    truth = wrapInt(truth, types[t].bits, types[t].signed) + 1n;
    render();
  });
  skipBtn.addEventListener("click", () => {
    const spec = types[t];
    log.push("… (skipping ahead) …\n");
    truth = 1n << BigInt(spec.bits - (spec.signed ? 3 : 2));
    doublings = spec.bits - (spec.signed ? 3 : 2);
    render();
  });
  const reset = () => {
    truth = 1n;
    doublings = 0;
    log = [];
    render();
  };
  resetBtn.addEventListener("click", reset);
  const seg = segmented((Object.keys(types) as T[]).map((v) => ({ value: v, label: v })), t, (v) => {
    t = v as T;
    reset();
  });
  body.append(
    el("div", { class: "controls" }, seg),
    el("div", { class: "widget-grid" }, el("div", {}, big, el("div", { style: "margin:10px 0 14px;font-size:14.5px" }, status), bitsBox), panel("Details", facts)),
    el("div", { class: "controls", style: "margin:16px 0 12px" }, doubleBtn, plusBtn, skipBtn, resetBtn),
    ledger,
  );
  render();
}

// ───────────────────────────── 12. floating-point explorer ─────────────────────────────

/** Exact rational arithmetic, used to show the *true* answer next to what C stores. */
interface Frac { n: bigint; d: bigint }
function parseFrac(s: string): Frac {
  const m = /^([-+]?)(\d*)(?:\.(\d*))?(?:[eE]([-+]?\d+))?$/.exec(s.trim());
  if (!m) throw new Error(`can't read ${s}`);
  const [, sign, ip = "", fp = "", ex = "0"] = m;
  let n = BigInt((ip || "0") + fp);
  let d = 10n ** BigInt(fp.length);
  const e = Number(ex);
  if (e > 0) n *= 10n ** BigInt(e);
  else if (e < 0) d *= 10n ** BigInt(-e);
  return { n: sign === "-" ? -n : n, d };
}
function fracDecimal(f: Frac, places: number): string {
  const neg = f.n < 0n !== f.d < 0n && f.n !== 0n;
  const n = f.n < 0n ? -f.n : f.n;
  const d = f.d < 0n ? -f.d : f.d;
  const ip = n / d;
  let r = n % d;
  let digits = "";
  for (let i = 0; i < places && r !== 0n; i++) {
    r *= 10n;
    digits += (r / d).toString();
    r %= d;
  }
  return `${neg ? "-" : ""}${ip}${digits ? "." + digits : ""}${r !== 0n ? "…" : ""}`;
}

/** log10 of a positive BigInt, accurate enough for counting digits. */
function log10Big(x: bigint): number {
  const s = x.toString();
  return s.length - 1 + Math.log10(Number(`${s[0]}.${s.slice(1, 16) || "0"}`));
}

/** How many significant decimal digits of `stored` agree with the exact value `truth`. */
function correctDigits(stored: Frac, truth: Frac): number | "exact" {
  const diffN = stored.n * truth.d - truth.n * stored.d;
  if (diffN === 0n) return "exact";
  const abs = (v: bigint) => (v < 0n ? -v : v);
  // relative error = |diff| / |truth| = |diffN| / |truth.n * stored.d|
  const rel = log10Big(abs(diffN)) - log10Big(abs(truth.n * stored.d));
  return Math.max(0, Math.floor(-rel));
}

function floatExplorer(body: HTMLElement): void {
  const presets = ["1/3", "4/3", "0.1", "0.1+0.2", "2/3", "0.5", "16777217", "1/10*3"];
  const input = el("input", { class: "field", type: "text", value: "1/3", style: "width:150px", "aria-label": "Expression", spellcheck: "false" });
  const results = el("div", { style: "display:grid;gap:12px" });
  const note = el("div", { class: "explain-box" });

  const update = () => {
    const m = /^\s*([-+]?[\d.]+(?:e[-+]?\d+)?)\s*(?:([-+*/])\s*([-+]?[\d.]+(?:e[-+]?\d+)?))?\s*(?:([-+*/])\s*([-+]?[\d.]+(?:e[-+]?\d+)?))?\s*$/i.exec(input.value);
    if (!m) {
      note.innerHTML = '<span class="tag warn">hmm</span> Type a number or a simple expression like <code>1/3</code>, <code>0.1+0.2</code> or <code>1/10*3</code>.';
      return;
    }
    const nums = [m[1], m[3], m[5]].filter((v): v is string => v !== undefined);
    const ops = [m[2], m[4]].filter((v): v is string => v !== undefined);
    const apply = (a: number, op: string, b: number) => (op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : a / b);
    const applyF = (a: Frac, op: string, b: Frac): Frac =>
      op === "+" ? { n: a.n * b.d + b.n * a.d, d: a.d * b.d }
        : op === "-" ? { n: a.n * b.d - b.n * a.d, d: a.d * b.d }
          : op === "*" ? { n: a.n * b.n, d: a.d * b.d }
            : { n: a.n * b.d, d: a.d * b.n };
    let fl = Math.fround(Number(nums[0]));
    let db = Number(nums[0]);
    let tr = parseFrac(nums[0]);
    for (let i = 0; i < ops.length; i++) {
      fl = Math.fround(apply(fl, ops[i], Math.fround(Number(nums[i + 1]))));
      db = apply(db, ops[i], Number(nums[i + 1]));
      if (tr.d === 0n) break;
      tr = applyF(tr, ops[i], parseFrac(nums[i + 1]));
    }
    if (tr.d === 0n || !Number.isFinite(db)) {
      note.innerHTML = "Division by zero: floats give <code>inf</code> (infinity) or <code>nan</code>.";
      results.replaceChildren();
      return;
    }
    const truth = fracDecimal(tr, 60);
    const truthDigits = truth.replace("…", "");
    const colour = (stored: string) => {
      let i = 0;
      while (i < stored.length && stored[i] === truthDigits[i]) i++;
      return `<span class="ok-d">${escapeHtml(stored.slice(0, i))}</span><span class="bad-d">${escapeHtml(stored.slice(i))}</span>`;
    };
    const card = (kind: "float" | "double", v: number) => {
      const exact = exactDecimal(v);
      const good = correctDigits(parseFrac(exact), tr);
      const p = floatParts(v, kind);
      const bits = p.sign + p.exponent + p.mantissa;
      const expEnd = 1 + p.exponent.length;
      const verdict = good === "exact" ? '<span class="tag good">stored exactly</span>' : `<span class="tag bad">not exact</span> correct to about ${good} significant digits`;
      return panel(
        `${kind} (${kind === "float" ? 32 : 64} bits)`,
        el("dl", {
          class: "kv",
          html: `<dt>%f</dt><dd>${formatFixed(v, 6)}</dd><dt>%.20f</dt><dd>${formatFixed(v, 20)}</dd><dt>exact</dt><dd class="digits">${colour(exact)}</dd><dt>verdict</dt><dd>${verdict}</dd>`,
        }),
        el("div", { style: "margin-top:10px" }, bitsView(bits, (i) => (i === 0 ? "sign" : i < expEnd ? "exp" : "man"), true)),
      );
    };
    results.replaceChildren(
      panel("true value (math)", el("div", { class: "digits" }, truth)),
      card("float", fl),
      card("double", db),
    );
    const special =
      input.value.replace(/\s/g, "") === "0.1+0.2"
        ? ` In C, <code>0.1 + 0.2 == 0.3</code> is <b>false</b>: 0.3 is stored as ${exactDecimal(0.3).slice(0, 22)}…, which is a different number. Compare floats with a tolerance instead.`
        : input.value.trim() === "16777217"
          ? " 16,777,217 = 2²⁴ + 1 needs 25 bits of mantissa; a float has only 24, so it becomes 16,777,216. Even whole numbers aren't safe in a float!"
          : "";
    note.innerHTML = `Green digits match the true value; <span style="color:var(--red)">red</span> digits are where the stored binary approximation goes wrong. A double keeps about twice as many correct digits as a float, but it's still finite.${special}`;
  };
  const bar = el("div", { class: "controls" }, el("label", { class: "ctl" }, "Expression:", input));
  for (const p of presets) {
    const b = el("button", { class: "btn ghost sm mono", type: "button" }, p);
    b.addEventListener("click", () => {
      input.value = p;
      update();
    });
    bar.appendChild(b);
  }
  input.addEventListener("input", update);
  body.append(bar, results, note);
  update();
}

// ───────────────────────────── register ─────────────────────────────

mountWidgets({
  pipeline: { title: "From source code to a running program", build: pipeline },
  terminal: { title: "Practice terminal", build: terminalWidget },
  anatomy: { title: "Anatomy of hello.c", build: anatomy },
  printf: { title: "printf playground", build: printfPlayground },
  bits: { title: "What a type looks like in memory", build: typeBits },
  compare: { title: "compare.c: which lines actually run?", build: branchCompare },
  logic: { title: "Logical operators lab", build: logicLab },
  loop: { title: "Loop tracer", build: loopTracer },
  mario: { title: "Mario block builder (nested loops)", build: marioBuilder },
  division: { title: "Division & casting lab", build: divisionLab },
  overflow: { title: "Double the dollars: integer overflow", build: overflowSim },
  float: { title: "Floating-point explorer", build: floatExplorer },
});
