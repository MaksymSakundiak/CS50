/*
 * Week 4 (Memory): interactive widgets for the lecture page.
 * Each widget is mounted on <div data-widget="name"> in index.html.
 * assets/ts/memory.ts draws stack, heap and arrows. stories.ts holds the step-by-step stories.
 */
import { mountWidgets } from "../assets/ts/site.js";
import { el, segmented } from "../assets/ts/dom.js";
import { memoryDemo, MemoryView } from "../assets/ts/memory.js";
import type { Cell } from "../assets/ts/memory.js";
import { button, CodeView, hint, memCell, panel, Player, term } from "../assets/ts/widgets.js";
import { BINKY, COPY, POINTER, SWAP } from "./stories.js";

const hx = (n: number, width = 2) => n.toString(16).padStart(width, "0");
const addr = (n: number) => `0x${n.toString(16)}`;
const num = (n: number) => n.toLocaleString("en-US");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plural = (n: number, word: string) => `${num(n)} ${word}${n === 1 ? "" : "s"}`;

// ───────────────────────────── resolution ─────────────────────────────

const SCENE = 512;
/** A small postcard with coarse shapes and fine details, so that every resolution loses something. */
function drawPostcard(): ImageData {
  const canvas = el("canvas", { width: SCENE, height: SCENE });
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const fill = (color: string, draw: () => void) => { g.fillStyle = color; g.beginPath(); draw(); g.fill(); };
  const sky = g.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, "#1b2a6b"); sky.addColorStop(0.6, "#d8577a"); sky.addColorStop(1, "#ffb35c");
  g.fillStyle = sky; g.fillRect(0, 0, SCENE, 340);
  fill("#ffe27a", () => g.arc(350, 215, 58, 0, 7));
  fill("#4b3a78", () => { g.moveTo(0, 330); g.lineTo(120, 150); g.lineTo(215, 265); g.lineTo(285, 205); g.lineTo(420, 330); });
  fill("#ffffff", () => { g.moveTo(120, 150); g.lineTo(88, 198); g.lineTo(108, 190); g.lineTo(122, 206); g.lineTo(138, 188); g.lineTo(156, 194); });
  fill("#2c6e8f", () => g.rect(0, 330, SCENE, 182));
  g.fillStyle = "#ffd98a";
  for (let i = 0; i < 9; i++) g.fillRect(350 - (52 - i * 5), 342 + i * 15, 2 * (52 - i * 5), 4);
  fill("#5b2b1a", () => { g.moveTo(95, 410); g.lineTo(245, 410); g.lineTo(215, 446); g.lineTo(122, 446); });
  fill("#ffffff", () => { g.moveTo(166, 262); g.lineTo(166, 400); g.lineTo(92, 400); });
  fill("#f4584c", () => { g.moveTo(174, 282); g.lineTo(174, 400); g.lineTo(236, 400); });
  g.strokeStyle = "#1a1a2e"; g.lineWidth = 4;
  for (const [x, y] of [[60, 80], [96, 60], [250, 95], [292, 70]]) { g.beginPath(); g.arc(x - 9, y, 9, 3.5, 6.1); g.moveTo(x + 1, y - 3); g.arc(x + 9, y, 9, 3.5, 6.1); g.stroke(); }
  g.fillStyle = "#ffffff"; g.font = "bold 26px Helvetica, Arial, sans-serif"; g.fillText("This is CS50.", 312, 490);
  return g.getImageData(0, 0, SCENE, SCENE);
}

function pixelsDemo(body: HTMLElement): void {
  const SIZES = [8, 16, 32, 64, 128, 256];
  const full = drawPostcard().data;
  /** Average every block of the big picture into one pixel. */
  const shrink = (n: number): number[] => {
    const step = SCENE / n;
    const out: number[] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const sum = [0, 0, 0];
      for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) for (let k = 0; k < 3; k++) sum[k] += full[((y * step + j) * SCENE + x * step + i) * 4 + k];
      sum.forEach((s) => out.push(Math.round(s / (step * step))));
    }
    return out;
  };
  const versions = new Map(SIZES.map((n) => [n, shrink(n)]));
  let n = 16;
  let mono = false;
  let picked = { x: 0.68, y: 0.42 }; // inside the sun
  const rgbAt = (size: number, x: number, y: number) => {
    const p = versions.get(size)!.slice((y * size + x) * 3, (y * size + x) * 3 + 3);
    return mono ? Array<number>(3).fill(p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11 > 118 ? 255 : 0) : p;
  };
  const paint = (canvas: HTMLCanvasElement, size: number) => {
    canvas.width = canvas.height = size;
    const g = canvas.getContext("2d")!;
    const image = g.createImageData(size, size);
    for (let i = 0; i < size * size; i++) image.data.set([...rgbAt(size, i % size, Math.floor(i / size)), 255], i * 4);
    g.putImageData(image, 0, 0);
  };
  const big = el("canvas", { class: "pix-big", role: "img", "aria-label": "A sailing boat in front of mountains, drawn with square pixels" });
  const marker = el("i", { class: "pix-mark" });
  const info = el("dl", { class: "kv" });
  const thumbs = SIZES.map((size) => {
    const canvas = el("canvas", {});
    const b = el("button", { type: "button", class: "pix-thumb" }, canvas, el("small", {}, `${size} × ${size}`));
    b.addEventListener("click", () => { n = size; render(); });
    return { size, canvas, b };
  });
  const render = () => {
    thumbs.forEach((t) => { paint(t.canvas, t.size); t.b.setAttribute("aria-pressed", String(t.size === n)); });
    paint(big, n);
    const [x, y] = [Math.min(n - 1, Math.floor(picked.x * n)), Math.min(n - 1, Math.floor(picked.y * n))];
    marker.style.cssText = `left:${(x / n) * 100}%;top:${(y / n) * 100}%;width:${100 / n}%;height:${100 / n}%`;
    const p = rgbAt(n, x, y);
    const bits = mono ? 1 : 24;
    const bytes = (n * n * bits) / 8;
    info.innerHTML = `<dt>pixels</dt><dd>${n} × ${n} = <b>${num(n * n)}</b></dd><dt>memory</dt><dd>${plural(bits, "bit")} per pixel, ${num(bytes)} bytes</dd><dt>this pixel</dt><dd>row ${y}, column ${x}</dd><dt>its value</dt><dd><i class="swatch" style="background:rgb(${p})"></i>${mono ? `${p[0] ? 1 : 0} (${p[0] ? "white" : "black"})` : `${p.join(", ")} = #${p.map((v) => hx(v)).join("")}`}</dd>`;
  };
  big.addEventListener("click", (e) => {
    const r = big.getBoundingClientRect();
    picked = { x: Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(0.999, (e.clientY - r.top) / r.height)) };
    render();
  });
  body.append(
    hint("One picture, six resolutions. Pick one, then click on the picture to look at a single pixel. From which size on can you read the writing at the bottom right?"),
    el("div", { class: "pix-strip" }, ...thumbs.map((t) => t.b)),
    el("div", { class: "controls" }, segmented([{ value: "24", label: "24 bits per pixel" }, { value: "1", label: "1 bit per pixel" }], "24", (v) => { mono = v === "1"; render(); })),
    el("div", { class: "pix-row" }, el("div", { class: "pix-frame" }, big, marker), info),
  );
  render();
}

// ───────────────────────────── colours ─────────────────────────────

function colorDemo(body: HTMLElement): void {
  const rgb = [255, 128, 0];
  const names = ["red", "green", "blue"];
  const swatch = el("div", { class: "color-swatch" });
  const code = el("input", { class: "field color-code", value: "", maxlength: 7, spellcheck: "false", "aria-label": "Hex colour code" });
  const rows = names.map((name, k) => {
    const slider = el("input", { type: "range", min: 0, max: 255, value: rgb[k], "aria-label": name });
    const text = el("span", { class: "mono color-sum" });
    slider.addEventListener("input", () => { rgb[k] = Number(slider.value); render(); });
    return { slider, text, root: el("div", { class: "color-row" }, el("b", {}, name), slider, text) };
  });
  const render = (typing = false) => {
    rows.forEach((r, k) => {
      const v = rgb[k];
      r.slider.value = String(v);
      const [a, b] = [Math.floor(v / 16), v % 16];
      r.text.innerHTML = `<b>${hx(v)}</b> = ${a} × 16 + ${b} = <b>${v}</b>`;
    });
    const hexCode = `#${rgb.map((v) => hx(v)).join("")}`;
    swatch.style.background = hexCode;
    swatch.setAttribute("aria-label", `Colour ${hexCode}`);
    if (!typing) code.value = hexCode;
  };
  const setHex = (text: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(text.trim());
    if (!m) return false;
    [0, 1, 2].forEach((k) => (rgb[k] = parseInt(m[1].slice(2 * k, 2 * k + 2), 16)));
    return true;
  };
  code.addEventListener("input", () => { if (setHex(code.value)) render(true); });
  code.addEventListener("blur", () => render());
  body.append(
    el("div", { class: "color-top" }, swatch, el("div", {}, hint("Move the sliders, or type a code such as <code>#1e90ff</code>."), code)),
    ...rows.map((r) => r.root),
    el("div", { class: "controls", style: "margin:14px 0 0" }, ...([["white", "ffffff"], ["black", "000000"], ["yellow", "ffff00"], ["gray", "808080"], ["purple", "800080"]] as const).map(([name, h]) => button(name, () => { setHex(h); render(); }))),
  );
  render();
}

// ───────────────────────────── counting in hexadecimal ─────────────────────────────

function hexDemo(body: HTMLElement): void {
  let n = 26;
  const input = el("input", { class: "field", type: "number", min: 0, max: 4095, value: n, style: "width:90px", "aria-label": "Decimal number" });
  const columns = el("div", { class: "hex-cols" });
  const sum = el("div", { class: "explain-box" });
  const set = (v: number, typing = false) => {
    n = Math.max(0, Math.min(4095, Math.round(v) || 0));
    if (!typing) input.value = String(n);
    const digits = hx(n, n > 255 ? 3 : 2);
    const values = [...digits].map((d) => parseInt(d, 16));
    columns.replaceChildren(...values.map((v2, i) => {
      const power = digits.length - 1 - i;
      const bits = v2.toString(2).padStart(4, "0");
      return el("div", { class: "hex-col" }, el("small", { html: `16<sup>${power}</sup> = ${16 ** power}` }), el("b", {}, digits[i]), el("span", { class: "mono" }, `${v2} × ${16 ** power} = ${v2 * 16 ** power}`), el("div", { class: "byte" }, ...[...bits].map((b) => el("span", { class: `bit ${b === "1" ? "on" : ""}` }, b))));
    }));
    sum.innerHTML = `<b>${n}</b> in decimal is <b>0x${digits}</b> in hexadecimal and <b>${values.map((d) => d.toString(2).padStart(4, "0")).join(" ")}</b> in binary. Each hex digit stands for exactly 4 bits.`;
  };
  input.addEventListener("input", () => set(Number(input.value), true));
  input.addEventListener("blur", () => set(n));
  body.append(
    el("div", { class: "controls" }, button("− 1", () => set(n - 1)), input, button("+ 1", () => set(n + 1), "btn sm"), ...[9, 15, 16, 255, 256].map((v) => button(String(v), () => set(v)))),
    columns, sum,
  );
  set(n);
}

// ───────────────────────────── addresses ─────────────────────────────

function addressDemo(body: HTMLElement): void {
  const START = 16;
  const bytes = (size: number, write: (d: DataView) => void) => { const d = new DataView(new ArrayBuffer(size)); write(d); return [...new Uint8Array(d.buffer)]; };
  const TYPES: Record<string, { code: string; name: string; data: number[]; say: string }> = {
    char: { code: "char c = 'A';", name: "c", data: [65], say: "One byte: 0x41 is 65, the code of <code>A</code>." },
    int: { code: "int n = 50;", name: "n", data: bytes(4, (d) => d.setInt32(0, 50, true)), say: "0x32 is 3 × 16 + 2 = 50. (The lowest byte comes first. Most computers store numbers this way round. It's called <b>little-endian</b>.)" },
    double: { code: "double d = 2.5;", name: "d", data: bytes(8, (d) => d.setFloat64(0, 2.5, true)), say: "Eight bytes, in the floating-point format from Week 1." },
    pointer: { code: "int *p = &x;", name: "p", data: bytes(8, (d) => d.setUint32(0, 0x7fc, true)), say: "A pointer takes 8 bytes, whatever it points to. This one contains the address 0x7fc." },
  };
  let type = "int";
  let style = "0x";
  const grid = el("div", { class: "addr-grid" });
  const note = el("div", { class: "explain-box" });
  const label = (i: number) => (style === "dec" ? String(i) : style === "hex" ? i.toString(16) : addr(i));
  const render = () => {
    const t = TYPES[type];
    grid.replaceChildren(...Array.from({ length: 32 }, (_, i) => {
      const k = i - START;
      const mine = k >= 0 && k < t.data.length;
      return el("div", { class: `addr ${mine ? "mine" : ""} ${k === 0 ? "first" : ""}` }, el("small", {}, label(i)), el("b", {}, mine ? hx(t.data[k]) : ""));
    }));
    const last = START + t.data.length - 1;
    note.innerHTML = `<code>${t.code}</code> takes ${plural(t.data.length, "byte")}${t.data.length > 1 ? `, from ${label(START)} to ${label(last)}. Its address is the address of its <b>first</b> byte` : ""}: <code>&amp;${t.name}</code> is <b>${label(START)}</b>. ${style === "hex" ? "<b>But is that ten or sixteen?</b> You can't tell, and that's why we write 0x in front." : t.say}`;
  };
  body.append(
    el("div", { class: "controls" }, segmented([["char", "char"], ["int", "int"], ["double", "double"], ["pointer", "int *"]].map(([value, text]) => ({ value, label: text })), type, (v) => { type = v; render(); }), segmented([{ value: "dec", label: "decimal" }, { value: "hex", label: "hex" }, { value: "0x", label: "hex with 0x" }], style, (v) => { style = v; render(); })),
    grid, note,
  );
  render();
}

// ───────────────────────────── a string is an address ─────────────────────────────

/** A panel whose title is code, so it keeps its upper and lower case. */
const codePanel = (title: string, ...children: HTMLElement[]) => el("div", { class: "panel" }, el("div", { class: "panel-title as-code" }, title), ...children);

const shown = (ch: string): Cell => (ch === "\0" ? { v: "\\0", state: "nul" } : { v: ch === " " ? "␣" : ch });
/** Only single-byte characters: one box per byte. */
const ascii = (s: string, max: number) => [...s].filter((ch) => ch >= " " && ch <= "~").slice(0, max).join("");

function stringDemo(body: HTMLElement): void {
  const input = el("input", { class: "field", value: "HI!", maxlength: 7, spellcheck: "false", style: "width:120px", "aria-label": "The string s" });
  const view = new MemoryView();
  const out = term();
  const render = () => {
    const s = ascii(input.value, 7);
    view.set({
      stack: [{ title: "main", blocks: [{ id: "s", name: "s", addr: "0x7f8", cells: [{ v: "0x500" }], to: "S:0" }] }],
      heap: [{ title: "the characters", blocks: [{ id: "S", name: plural(s.length + 1, "byte"), addr: "0x500", cells: [...s, "\0"].map(shown), each: true }] }],
    });
    const row = (value: string, what: string) => `${esc(value.padEnd(9))}<span class="meta">${what}</span>`;
    out.innerHTML = [row(s, 'printf("%s", s)'), row("0x500", 'printf("%p", s)'), ...[...s, "\0"].map((ch, i) => row(addr(0x500 + i), `&amp;s[${i}]${ch === "\0" ? "   the \\0" : ""}`))].join("\n");
  };
  input.addEventListener("input", render);
  body.append(el("div", { class: "controls" }, el("label", { class: "ctl" }, el("code", {}, "char *s ="), input)), view.root, el("div", { style: "margin-top:14px" }, out));
  render();
}

// ───────────────────────────── pointer arithmetic ─────────────────────────────

function arithmeticDemo(body: HTMLElement): void {
  const KINDS: Record<string, { size: number; decl: string; items: string[] }> = {
    char: { size: 1, decl: 'char *p = "HI!";', items: ["H", "I", "!", "\\0"] },
    int: { size: 4, decl: "int a[] = {10, 20, 30, 40}; int *p = a;", items: ["10", "20", "30", "40"] },
    double: { size: 8, decl: "double a[] = {0.5, 1.5, 2.5, 3.5}; double *p = a;", items: ["0.5", "1.5", "2.5", "3.5"] },
  };
  let kind = "char";
  let k = 1;
  const row = el("div", { class: "arith" });
  const decl = el("code", {});
  const kv = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box" });
  const label = el("b", { class: "mono" });
  const slider = el("input", { type: "range", min: 0, max: 5, value: k, "aria-label": "k" });
  const render = () => {
    const t = KINDS[kind];
    label.textContent = String(k);
    decl.textContent = t.decl;
    row.replaceChildren(...Array.from({ length: 6 }, (_, i) => el("div", { class: `arith-el ${i >= t.items.length ? "oob" : ""} ${i === k ? "on" : ""}` },
      el("span", { class: "arrow-down" }, i === k ? `p + ${k}` : ""), el("b", {}, t.items[i] ?? "?"), el("span", { class: "ticks" }, ...Array.from({ length: t.size }, () => el("i"))), el("small", {}, addr(0x500 + i * t.size)))));
    const inside = k < t.items.length;
    kv.innerHTML = `<dt>p</dt><dd>0x500</dd><dt>p + ${k}</dt><dd>0x500 + ${k} × ${plural(t.size, "byte")} = <b>${addr(0x500 + k * t.size)}</b></dd><dt>*(p + ${k})</dt><dd>${inside ? `<b>${t.items[k]}</b>, the same as p[${k}]` : '<span class="tag bad">outside the array</span>'}</dd>${kind === "char" ? `<dt>printf("%s", p + ${k})</dt><dd>${inside ? `<b>${esc(t.items.slice(k, 3).join("")) || "(nothing: it starts at the \\0)"}</b>` : '<span class="tag bad">outside the array</span>'}</dd>` : ""}`;
    note.innerHTML = inside
      ? `+ 1 means "one <b>${kind}</b> further", not "one byte further". The compiler multiplies by <code>sizeof(${kind})</code>, which is ${t.size}, for you.`
      : "C happily calculates the address, but nothing there belongs to you. Reading it gives garbage or a crash.";
  };
  slider.addEventListener("input", () => { k = Number(slider.value); render(); });
  body.append(
    el("div", { class: "controls" }, segmented(["char", "int", "double"].map((v) => ({ value: v, label: `${v} *p` })), kind, (v) => { kind = v; render(); }), el("label", { class: "ctl" }, "k =", label, slider)),
    el("p", { class: "hint" }, decl), row, kv, note,
  );
  render();
}

// ───────────────────────────── comparing strings ─────────────────────────────

function compareDemo(body: HTMLElement): void {
  const s = el("input", { class: "field", value: "HI!", maxlength: 6, spellcheck: "false", style: "width:96px", "aria-label": "s" });
  const t = el("input", { class: "field", value: "HI!", maxlength: 6, spellcheck: "false", style: "width:96px", "aria-label": "t" });
  let shared = false;
  const view = new MemoryView();
  const left = el("div", {});
  const right = el("div", {});
  const note = el("div", { class: "explain-box" });
  const answer = (same: boolean) => `<span class="tag ${same ? "good" : "bad"}">${same ? "Same" : "Different"}</span>`;
  const render = () => {
    const a = ascii(s.value, 6);
    const b = shared ? a : ascii(t.value, 6);
    t.disabled = shared;
    if (shared) t.value = s.value;
    // look at the characters one by one until they differ or the strings end
    const [x, y] = [`${a}\0`, `${b}\0`];
    let stop = 0;
    while (x[stop] === y[stop] && x[stop] !== "\0") stop++;
    const equal = x[stop] === y[stop];
    const cells = (text: string) => [...text].map((ch, i): Cell => ({ ...shown(ch), state: i === stop && !equal ? "bad" : i <= stop ? "read" : shown(ch).state }));
    const tAt = shared ? 0x500 : 0x510;
    view.set({
      stack: [{ title: "main", blocks: [{ id: "s", name: "s", addr: "0x7f8", cells: [{ v: "0x500" }], to: "S:0" }, { id: "t", name: "t", addr: "0x7f0", cells: [{ v: addr(tAt) }], to: shared ? "S:0" : "T:0" }] }],
      heap: [{ title: "heap", blocks: [{ id: "S", name: "first string", addr: "0x500", cells: cells(x) }, ...(shared ? [] : [{ id: "T", name: "second string", addr: "0x510", cells: cells(y) }])] }],
    });
    left.innerHTML = `<p class="mono">0x500 == ${addr(tAt)}</p>${answer(shared)}`;
    const ch = (c: string) => (c === "\0" ? "\\0" : esc(c));
    right.innerHTML = `<p class="mono">${[...x.slice(0, stop + 1)].map((c, i) => `${ch(c)} ${c === y[i] ? "=" : "≠"} ${ch(y[i])}`).join(", ")}</p>${answer(equal)}`;
    note.innerHTML = shared
      ? "After <code>t = s</code> there's only one string, so even the addresses are equal."
      : equal ? "The same letters, but in two different places. <code>==</code> compares the <b>addresses</b>, so it says \"different\"." : "<code>strcmp</code> stops at the first pair that differs. <code>==</code> never looks at the letters at all.";
  };
  s.addEventListener("input", render);
  t.addEventListener("input", render);
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "s:", s), el("label", { class: "ctl" }, "t:", t), segmented([{ value: "own", label: "typed separately" }, { value: "shared", label: "t = s" }], "own", (v) => { shared = v === "shared"; render(); })),
    view.root,
    el("div", { class: "two-col", style: "margin:14px 0 0" }, codePanel("if (s == t)", left), codePanel("if (strcmp(s, t) == 0)", right)),
    note,
  );
  render();
}

// ───────────────────────────── find the memory bug ─────────────────────────────

interface Bug { name: string; code: string; lines: number[]; asan: string; valgrind: string; why: string; miss: string }
const BUGS: Bug[] = [
  {
    name: "the forgotten one", lines: [3, 4, 5], miss: "This line is fine. Is anything still missing at the end?",
    code: `int main(void)
{
    char *s = malloc(6);
    strcpy(s, "hello");
    printf("%s\\n", s);
}`,
    asan: "LeakSanitizer: detected memory leaks\nDirect leak of 6 byte(s) in 1 object(s)", valgrind: "6 bytes in 1 blocks are definitely lost",
    why: "There's a <code>malloc</code> but no <code>free(s);</code>. It belongs at the end, after the last use. This is a <b>memory leak</b>. The tools point at the line with <code>malloc</code>, because that's where the lost block came from.",
  },
  {
    name: "one step too far", lines: [4, 6], miss: "This line is fine. How many ints fit into the block, and what's the largest index?",
    code: `int main(void)
{
    int *a = malloc(3 * sizeof(int));
    for (int i = 0; i <= 3; i++)
    {
        a[i] = i * i;
    }
    free(a);
}`,
    asan: "heap-buffer-overflow\nWRITE of size 4 ... 0 bytes after 12-byte block", valgrind: "Invalid write of size 4",
    why: "Three ints have the indexes 0, 1 and 2, but <code>&lt;=</code> also lets <code>a[3]</code> through. It should be <code>i &lt; 3</code>. \"0 bytes after a 12-byte block\" means: directly behind the end.",
  },
  {
    name: "a little too small", lines: [4, 5], miss: "This line is fine. Count the bytes of \"hello\", all of them.",
    code: `int main(void)
{
    char *s = "hello";
    char *t = malloc(strlen(s));
    strcpy(t, s);
    printf("%s\\n", t);
    free(t);
}`,
    asan: "heap-buffer-overflow\nWRITE of size 6 ... 0 bytes after 5-byte block", valgrind: "Invalid write of size 1",
    why: "<code>strlen</code> doesn't count the <code>\\0</code>, but <code>strcpy</code> copies it. So 6 bytes go into a block of 5. It has to be <code>malloc(strlen(s) + 1)</code>.",
  },
  {
    name: "too late", lines: [5, 6], miss: "This line is fine. When exactly does the block stop being yours?",
    code: `int main(void)
{
    int *p = malloc(sizeof(int));
    *p = 50;
    free(p);
    printf("%i\\n", *p);
}`,
    asan: "heap-use-after-free\nREAD of size 4", valgrind: "Invalid read of size 4",
    why: "After <code>free(p)</code> the block may already belong to something else. <code>p</code> still holds the address (it's a <b>dangling pointer</b>), but you mustn't follow it. Print first, then free.",
  },
  {
    name: "one free too many", lines: [6, 7], miss: "This line is fine. How many blocks are there, and how often is each one given back?",
    code: `int main(void)
{
    char *s = malloc(4);
    char *t = s;
    strcpy(s, "HI!");
    free(s);
    free(t);
}`,
    asan: "attempting double-free", valgrind: "Invalid free() / delete / delete[] / realloc()",
    why: "<code>t</code> is only a second pointer to the <b>same</b> block. One <code>malloc</code> means exactly one <code>free</code>.",
  },
  {
    name: "pointing nowhere", lines: [3, 5], miss: "This line is fine. Where will the letters go?",
    code: `int main(void)
{
    char *s;
    printf("s: ");
    scanf("%s", s);
    printf("%s\\n", s);
}`,
    asan: "(the compiler already complains)\nwarning: variable 's' is uninitialized when used here", valgrind: "Use of uninitialised value of size 8",
    why: "<code>s</code> has never been given an address, so <code>scanf</code> writes your text to a <b>garbage address</b>. It needs memory first: <code>char s[50];</code> or <code>malloc</code>.",
  },
];

function bugsDemo(body: HTMLElement): void {
  let at = 0;
  const solved = new Set<number>();
  const code = el("div", { class: "bug-code", role: "group", "aria-label": "Click the line with the bug" });
  const report = term();
  const reportPanel = panel("What the tools say", report);
  const note = el("div", { class: "explain-box" });
  const score = el("span", { class: "muted", style: "font-size:13px" });
  const tabs = el("div", { class: "controls" });
  const reveal = () => {
    const bug = BUGS[at];
    solved.add(at);
    [...code.querySelectorAll("button")].forEach((b, i) => b.classList.toggle("found", bug.lines.includes(i + 1)));
    report.textContent = `AddressSanitizer:\n${bug.asan}\n\nValgrind:\n${bug.valgrind}`;
    reportPanel.hidden = false;
    note.innerHTML = bug.why;
    status();
  };
  const status = () => {
    score.textContent = `${solved.size} of ${BUGS.length} found`;
    [...tabs.querySelectorAll("button")].forEach((b, i) => { b.setAttribute("aria-pressed", String(i === at)); b.classList.toggle("is-right", solved.has(i)); });
  };
  const show = (i: number) => {
    at = i;
    const bug = BUGS[i];
    const lines = new CodeView(bug.code).root.querySelectorAll<HTMLElement>(".line");
    code.replaceChildren(...[...lines].map((line, k) => {
      const b = el("button", { type: "button", class: "bug-line", "aria-label": `Line ${k + 1}: ${line.textContent}` }, el("span", { class: "bug-ln" }, k + 1), line);
      b.addEventListener("click", () => {
        if (bug.lines.includes(k + 1)) reveal();
        else if (!solved.has(at)) { b.classList.add("wrong"); note.innerHTML = bug.miss; }
      });
      return b;
    }));
    reportPanel.hidden = true;
    note.innerHTML = "Every program here compiles. Which line is the problem? <b>Click it.</b>";
    status();
    if (solved.has(i)) reveal();
  };
  BUGS.forEach((b, i) => tabs.append(button(`${i + 1} · ${b.name}`, () => show(i))));
  body.append(tabs, code, note, reportPanel, el("div", { class: "controls", style: "margin:14px 0 0" }, button("Show me", reveal), button("Next →", () => show((at + 1) % BUGS.length), "btn sm"), score));
  show(0);
}

// ───────────────────────────── the memory layout ─────────────────────────────

function layoutDemo(body: HTMLElement): void {
  const ABOUT: Record<string, [string, string]> = {
    code: ["machine code", "Your compiled program, the zeros and ones from <code>make</code>. When you <b>run</b> it, it's loaded from the disk into memory. String literals such as <code>\"Hi!\"</code> live right next to it, and both are read-only."],
    globals: ["globals", "Variables declared <b>outside</b> all functions. They exist from the start of the program to its end, and every function can use them."],
    heap: ["heap", "The storage room for <code>malloc</code>. In the picture it grows <b>downwards</b>. A block stays yours until you call <code>free</code>, even after the function that asked for it has returned."],
    free: ["unused", "Room for both to grow. If the program ever filled it up, heap and stack would meet, and something would be overwritten."],
    stack: ["stack", "One <b>frame</b> per function call, with its parameters and local variables. It grows <b>upwards</b>: the newest call is on top. When a function returns, its frame is given up automatically."],
  };
  const ROOM = 9;
  let blocks = 1;
  let frames = 1;
  let focus = "stack";
  let message = "";
  const names = ["main", "swap", "print", "draw(3)", "draw(2)", "draw(1)", "draw(0)", "draw(-1)", "draw(-2)", "draw(-3)"];
  const pic = el("div", { class: "layout" });
  const note = el("div", { class: "explain-box", style: "margin-top:0" });
  const region = (key: string, ...inner: HTMLElement[]) => {
    const b = el("button", { type: "button", class: `region in-${key} ${focus === key ? "on" : ""}`, "aria-pressed": String(focus === key) }, el("span", { class: "region-name" }, ABOUT[key][0]), ...inner);
    b.addEventListener("click", () => { focus = key; message = ""; render(); });
    return b;
  };
  const render = () => {
    const left = ROOM - blocks - frames;
    pic.classList.toggle("crash", left < 0);
    pic.replaceChildren(
      region("code"), region("globals"),
      region("heap", ...Array.from({ length: blocks }, (_, i) => el("span", { class: "chunk" }, `malloc #${i + 1}`)), el("span", { class: "way" }, "↓")),
      region("free", ...(left < 0 ? [el("span", { class: "boom" }, "✗ collision")] : [el("span", { style: `height:${left * 26}px` })])),
      region("stack", el("span", { class: "way" }, "↑"), ...Array.from({ length: frames }, (_, i) => el("span", { class: "chunk" }, names[i])).reverse()),
    );
    const over = left < 0;
    call.disabled = alloc.disabled = over;
    back.disabled = frames === 1;
    release.disabled = blocks === 0;
    note.innerHTML = over ? "Heap and stack have run into each other. On a real computer there's much more room, and a limit that stops the program first: too many calls and it crashes (<b>stack overflow</b>), too much <code>malloc</code> and you get <code>NULL</code>." : `<b>${ABOUT[focus][0]}</b>: ${message || ABOUT[focus][1]}`;
  };
  const act = (key: string, text: string, change: () => void) => () => { change(); focus = key; message = text; render(); };
  const call = button("call a function", act("stack", "A new frame on top, with room for the function's own variables.", () => frames++), "btn sm");
  const back = button("return", act("stack", "The top frame is given up. Nothing is erased, so whatever stays behind is <b>garbage</b> for the next function that gets this memory.", () => frames--));
  const alloc = button("malloc(…)", act("heap", "A new block. Nobody takes it away when a function returns, so somebody has to call <code>free</code>.", () => blocks++), "btn sm");
  const release = button("free(…)", act("heap", "The block can be used for something else now.", () => blocks--));
  const where: [string, string][] = [["int score = 0; above main", "globals"], ["int x = 1; in main", "stack"], ["the parameter int n", "stack"], ["malloc(100)", "heap"], ["\"Hi!\"", "code"], ["char s[4]; in main", "stack"], ["the string from get_string", "heap"]];
  body.append(
    el("div", { class: "controls" }, call, back, alloc, release),
    el("div", { class: "layout-row" }, pic, el("div", { style: "display:grid;gap:12px;align-content:start" }, panel("Click a part of the picture", note), panel("Where does it live?", el("div", { class: "controls", style: "margin:0" }, ...where.map(([text, key]) => button(text, () => { focus = key; message = ""; render(); })))))),
  );
  render();
}

// ───────────────────────────── buffer overflow ─────────────────────────────

function overflowDemo(body: HTMLElement): void {
  const input = el("input", { class: "field", value: "hello99", maxlength: 11, spellcheck: "false", style: "width:140px", "aria-label": "What you type" });
  let safe = false;
  const cells = el("div", { class: "spill" });
  const out = term();
  const note = el("div", { class: "explain-box" });
  const render = () => {
    const typed = ascii(input.value, 11).replace(/ .*/, ""); // %s stops at a space
    const taken = safe ? typed.slice(0, 3) : typed;
    const memory = ["?", "?", "?", "?", "1", "2", "3", "4", "\0", "·", "·", "·"];
    [...taken, "\0"].forEach((ch, i) => { if (typed) memory[i] = ch; });
    const end = typed ? taken.length : -1;
    const owner = (i: number) => (i < 4 ? "s" : i < 9 ? "pin" : "other");
    cells.replaceChildren(...memory.map((ch, i) => el("div", { class: `spill-cell ${owner(i)} ${i <= end ? (i < 4 ? "written" : "spilled") : ""}` }, el("b", {}, ch === "\0" ? "\\0" : ch), el("small", {}, i < 4 ? `s[${i}]` : i < 9 ? `pin[${i - 4}]` : "…"))));
    const read = (from: number) => { let text = ""; for (let i = from; i < memory.length && memory[i] !== "\0"; i++) text += memory[i]; return text; };
    out.textContent = typed ? `s: ${typed}\ns:   ${read(0)}\npin: ${read(4)}` : "s: ";
    const lost = typed.slice(3);
    note.innerHTML = !typed ? "Type something." : end < 4
      ? safe && lost ? `<code>%3s</code> stops after 3 letters, so everything fits. The rest, "${esc(lost)}", waits for the next <code>scanf</code>.` : "It fits: up to 3 letters and the <code>\\0</code>."
      : `<code>s</code> has 4 bytes, but ${typed.length + 1} were written. ${typed.length === 4 ? "Only the <code>\\0</code> spills over, and suddenly the PIN is an <b>empty string</b>." : `The rest has overwritten the PIN${end > 8 ? " and whatever comes after it" : ""}.`} That's a <b>buffer overflow</b>.`;
  };
  input.addEventListener("input", render);
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "You type:", input), segmented([{ value: "s", label: 'scanf("%s", s)' }, { value: "3s", label: 'scanf("%3s", s)' }], "s", (v) => { safe = v === "3s"; render(); })),
    el("p", { class: "hint", html: '<code>char s[4];</code> directly followed by <code>char pin[5] = "1234";</code>' }),
    cells, el("div", { style: "margin-top:14px" }, out), note,
  );
  render();
}

// ───────────────────────────── file modes ─────────────────────────────

function filesDemo(body: HTMLElement): void {
  const PEOPLE = [["mak", "+1-2"], ["david", "+123-65"], ["hagrid", "+1-45"], ["ron", "+44-7"], ["luna", "+44-9"]];
  let mode = "w";
  let file: string | null = null;
  let turn = 0;
  const name = el("input", { class: "field", style: "width:96px", maxlength: 12, spellcheck: "false", "aria-label": "name" });
  const number = el("input", { class: "field", style: "width:110px", maxlength: 14, spellcheck: "false", "aria-label": "number" });
  const call = el("code", {});
  const disk = term();
  const size = el("span", { class: "muted mono", style: "font-size:12px" });
  const note = el("div", { class: "explain-box" });
  const suggest = () => { [name.value, number.value] = PEOPLE[turn % PEOPLE.length]; };
  const render = (text: string) => {
    call.textContent = `FILE *file = fopen("phonebook.csv", "${mode}");`;
    disk.textContent = file === null ? "(there is no such file)" : file || "(empty)";
    size.textContent = file === null ? "" : plural(file.length, "byte");
    remove.disabled = file === null;
    note.innerHTML = text;
  };
  const run = button("▶ Run ./phonebook", () => {
    const line = `${name.value},${number.value}\n`;
    const before = file;
    if (mode === "r") {
      render(before === null ? "<code>\"r\"</code> only reads. The file doesn't exist, so <code>fopen</code> returns <b>NULL</b>, and the program ends with <code>return 1</code>." : "<code>\"r\"</code> only reads, so <code>fprintf</code> fails and the file stays as it is.");
      return;
    }
    file = mode === "a" ? (before ?? "") + line : line;
    turn++;
    suggest();
    render(mode === "a"
      ? `<code>"a"</code> appends: the new line comes <b>after</b> ${before ? "everything that was there" : "nothing yet, because the file was just created"}.`
      : before === null ? "The file didn't exist, so <code>\"w\"</code> created it. Now run the program again!" : "<code>\"w\"</code> <b>emptied the file first</b>, at the moment it was opened. Only the newest line is left.");
  }, "btn sm");
  const remove = button("Delete the file", () => { file = null; render("Gone. What does each mode do when there's no file?"); });
  body.append(
    el("div", { class: "controls" }, segmented([{ value: "w", label: '"w" write' }, { value: "a", label: '"a" append' }, { value: "r", label: '"r" read' }], mode, (v) => { mode = v; render("Run the program a few times and watch the file."); })),
    el("p", { class: "hint" }, call),
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "name", name), el("label", { class: "ctl" }, "number", number), run, remove),
    el("div", { class: "panel" }, el("div", { class: "lane-title", style: "margin:0 0 10px" }, el("span", { class: "panel-title as-code", style: "margin:0" }, "phonebook.csv, on the disk"), size), disk),
    note,
  );
  suggest();
  render("Run the program a few times and watch the file.");
}

// ───────────────────────────── copying a file through a buffer ─────────────────────────────

function copyFileDemo(body: HTMLElement): void {
  const DATA = [..."mak,+1-2\n"];
  const shownByte = (b: string) => (b === "\n" ? "\\n" : b);
  let size = 1;
  interface Step { line: number; src: number; got: number; buffer: string[]; dest: number; reads: number; note: string }
  let steps: Step[] = [];
  const source = () => `BYTE buffer[${size}];
size_t n;
while ((n = fread(buffer, 1, ${size}, src)) != 0)
{
    fwrite(buffer, 1, n, dest);
}`;
  const code = new CodeView(source());
  const rows = [el("div", { class: "mem" }), el("div", { class: "mem" }), el("div", { class: "mem" })];
  const kv = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box", style: "margin-top:0" });
  const record = () => {
    steps = [{ line: 0, src: 0, got: 0, buffer: [], dest: 0, reads: 0, note: `The file has ${DATA.length} bytes. The buffer has room for ${size}.` }];
    let buffer: string[] = [];
    let reads = 0;
    let pos = 0;
    for (;;) {
      const part = DATA.slice(pos, pos + size);
      const written = pos;
      pos += part.length;
      reads++;
      buffer = [...part, ...buffer.slice(part.length)];
      const short = part.length < size;
      steps.push({ line: 3, src: pos, got: part.length, buffer: [...buffer], dest: written, reads, note: part.length === 0 ? "Nothing left: <code>fread</code> returns <b>0</b>, and the loop ends." : `<code>fread</code> puts the next ${plural(part.length, "byte")} into the buffer and returns <b>${part.length}</b>.${short ? ` Only ${part.length}, because the file ends here. The rest of the buffer is <b>old data</b>.` : ""}` });
      if (!part.length) break;
      steps.push({ line: 5, src: pos, got: part.length, buffer: [...buffer], dest: pos, reads, note: `<code>fwrite</code> writes ${size === 1 ? "that byte" : `<code>n</code> = ${part.length} of them`} to the new file.${short ? ` Writing ${size} here would add garbage to the copy.` : ""}` });
    }
  };
  const player = new Player((k) => {
    const s = steps[k];
    code.mark(s.line ? [s.line] : []);
    const read = s.line === 3 || s.line === 5;
    rows[0].replaceChildren(...DATA.map((b, i) => memCell(shownByte(b), String(i), read && i >= s.src - s.got && i < s.src ? "on" : i < s.src ? "used" : "")));
    rows[1].replaceChildren(...Array.from({ length: size }, (_, i) => memCell(s.buffer[i] === undefined ? "?" : shownByte(s.buffer[i]), `[${i}]`, i < s.got ? "on" : s.buffer[i] === undefined ? "" : "used")));
    rows[2].replaceChildren(...DATA.map((b, i) => memCell(i < s.dest ? shownByte(b) : " ", String(i), s.line === 5 && i >= s.dest - s.got && i < s.dest ? "on" : "")));
    kv.innerHTML = `<dt>fread calls</dt><dd>${s.reads}</dd><dt>bytes copied</dt><dd>${s.dest} of ${DATA.length}</dd>`;
    note.innerHTML = s.note;
  }, 1100);
  const load = () => { code.set(source()); record(); player.load(steps.length); };
  body.append(
    el("div", { class: "controls" }, el("span", { class: "muted", style: "font-size:13.5px" }, "Buffer size:"), segmented([1, 4, 8].map((v) => ({ value: String(v), label: plural(v, "byte") })), "1", (v) => { size = Number(v); load(); })),
    ...["src", "buffer", "dest"].map((n, k) => el("div", { class: "mem-row small-cells" }, el("span", { class: "name" }, n), rows[k])),
    player.root,
    el("div", { class: "widget-grid" }, code.root, el("div", { style: "display:grid;gap:12px" }, panel("What's happening", note), panel("Counted so far", kv))),
  );
  load();
}

// ───────────────────────────── looking into files ─────────────────────────────

interface Part { from: number; to: number; name: string; text: string; tone: number }
interface Sample { label: string; bytes: number[]; parts: Part[]; intro: string }
const fromHex = (s: string) => s.match(/../g)!.map((b) => parseInt(b, 16));

const SAMPLES: Sample[] = [
  (() => {
    const text = "mak,+1-2\ndavid,+123-65\nhagrid,+1-45\n";
    const parts: Part[] = [];
    let at = 0;
    text.split("\n").slice(0, -1).forEach((line) => {
      const comma = line.indexOf(",");
      parts.push({ from: at, to: at + comma - 1, name: "a name", text: `The letters of "${line.slice(0, comma)}", one byte each.`, tone: 1 }, { from: at + comma, to: at + comma, name: "the comma", text: "2c is 44, the code of a comma. That's all that separates the two values.", tone: 0 }, { from: at + comma + 1, to: at + line.length - 1, name: "a number", text: `"${line.slice(comma + 1)}" is text too: 31 is the code of the <i>character</i> 1.`, tone: 2 }, { from: at + line.length, to: at + line.length, name: "end of the line", text: "0a is 10, the code of <code>\\n</code>. You can't see it, but it's a byte like any other.", tone: 3 });
      at += line.length + 1;
    });
    return { label: "phonebook.csv", bytes: [...text].map((ch) => ch.charCodeAt(0)), parts, intro: "A text file is nothing but the codes of its characters. There's no <code>\\0</code> at the end: a file knows its own length." };
  })(),
  {
    label: "tiny.bmp",
    bytes: fromHex("424d460000000000000036000000280000000200000002000000010018000000000010000000130b0000130b00000000000000000000ff0000ffffff00000000ff00ff000000"),
    intro: "A picture of 2 × 2 pixels: red and green on top, blue and white below. 54 bytes of information <b>about</b> the picture, then the pixels.",
    parts: [
      { from: 0, to: 1, name: "signature", text: "42 4d is \"BM\" in ASCII. Every BMP file starts like this.", tone: 1 },
      { from: 2, to: 5, name: "file size", text: "46 00 00 00 is 0x46 = 70 bytes. The lowest byte comes first (little-endian).", tone: 2 },
      { from: 6, to: 9, name: "reserved", text: "Always 0.", tone: 0 },
      { from: 10, to: 13, name: "where the pixels start", text: "0x36 = 54, so right after the headers.", tone: 2 },
      { from: 14, to: 17, name: "size of the second header", text: "0x28 = 40 bytes. Together with the first 14 that makes 54.", tone: 0 },
      { from: 18, to: 21, name: "width", text: "2 pixels.", tone: 2 },
      { from: 22, to: 25, name: "height", text: "2 pixels.", tone: 2 },
      { from: 26, to: 27, name: "planes", text: "Always 1.", tone: 0 },
      { from: 28, to: 29, name: "bits per pixel", text: "0x18 = 24 bits: one byte each for blue, green and red.", tone: 2 },
      { from: 30, to: 53, name: "more details", text: "Compression (none), size of the pixel data (0x10 = 16 bytes), dots per metre for printing, and colours in the palette (none).", tone: 0 },
      { from: 54, to: 56, name: "bottom left pixel: blue", text: "ff 00 00. BMP stores <b>blue, green, red</b>, in that order, and starts with the <b>bottom</b> row.", tone: 3 },
      { from: 57, to: 59, name: "bottom right pixel: white", text: "ff ff ff: everything on.", tone: 1 },
      { from: 60, to: 61, name: "padding", text: "Every row must be a multiple of 4 bytes long. Two pixels are 6 bytes, so 2 empty ones are added.", tone: 0 },
      { from: 62, to: 64, name: "top left pixel: red", text: "00 00 ff: no blue, no green, full red.", tone: 3 },
      { from: 65, to: 67, name: "top right pixel: green", text: "00 ff 00.", tone: 1 },
      { from: 68, to: 69, name: "padding", text: "Two more bytes to fill up the row.", tone: 0 },
    ],
  },
  {
    label: "dot.png",
    bytes: fromHex("89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415478da63f8cfc0000003010100f70341430000000049454e44ae426082"),
    intro: "A single red pixel as a PNG file. PNG stores its data in labelled chunks, and compresses the pixels.",
    parts: [
      { from: 0, to: 7, name: "signature", text: "89 50 4e 47 …: the letters PNG are in there. Programs look at bytes like these to find out what a file <b>really</b> is. The ending .png is only part of the name.", tone: 1 },
      { from: 8, to: 32, name: "chunk IHDR", text: "The header: width 1, height 1, 8 bits per colour. PNG puts the <b>highest</b> byte first, the opposite of BMP.", tone: 2 },
      { from: 33, to: 56, name: "chunk IDAT", text: "The pixels, compressed. For one pixel that's longer than the 3 bytes themselves, but for real pictures it saves a lot.", tone: 3 },
      { from: 57, to: 68, name: "chunk IEND", text: "The end of the picture.", tone: 0 },
    ],
  },
  {
    label: "a compiled program",
    bytes: fromHex("cffaedfe0c000001000000000200000012000000600400008500200000000000"),
    intro: "The first 32 bytes of <code>p4</code>, one of my programs from this week, compiled on a Mac.",
    parts: [
      { from: 0, to: 3, name: "signature", text: "cf fa ed fe. Read backwards, that's 0xfeedfacf. Programmers like to spell words with hex digits. Programs on Linux start with 7f 45 4c 46, and the last three are the letters ELF.", tone: 1 },
      { from: 4, to: 11, name: "processor", text: "This program is for ARM processors, such as Apple's M chips. That's why it won't run on an older Mac with an Intel chip without being compiled again.", tone: 2 },
      { from: 12, to: 31, name: "what comes next", text: "The kind of file (2 = a program you can run), and how many entries describe the rest: code, constants, globals …", tone: 0 },
    ],
  },
];

function bytesDemo(body: HTMLElement): void {
  let sample = SAMPLES[0];
  let part: Part | null = null;
  const grid = el("div", { class: "hexdump" });
  const note = el("div", { class: "explain-box", style: "min-height:4.6em" });
  const say = () => { note.innerHTML = part ? `<b>${part.name}</b> (${part.from === part.to ? `byte ${part.from}` : `bytes ${part.from} to ${part.to}`}): ${part.text}` : `${sample.intro} <b>Click a byte.</b>`; };
  const mark = () => {
    grid.querySelectorAll<HTMLElement>("[data-i]").forEach((e) => { const i = Number(e.dataset.i); e.classList.toggle("on", part !== null && i >= part.from && i <= part.to); });
    say();
  };
  const show = (s: Sample) => {
    sample = s;
    part = null;
    const rows: HTMLElement[] = [];
    for (let r = 0; r < s.bytes.length; r += 8) {
      const slice = s.bytes.slice(r, r + 8);
      rows.push(el("div", { class: "hexrow" }, el("small", {}, hx(r, 4)), el("span", { class: "hexbytes" }, ...slice.map((b, k) => {
        const p = s.parts.find((x) => r + k >= x.from && r + k <= x.to) ?? null;
        const e = el("button", { type: "button", class: `hexbyte t${p?.tone ?? 0}`, "data-i": r + k, "aria-label": `Byte ${r + k}: ${hx(b)}, ${p?.name ?? ""}` }, hx(b));
        e.addEventListener("click", () => { part = p; mark(); });
        return e;
      })), el("span", { class: "hextext" }, ...slice.map((b, k) => el("i", { "data-i": r + k }, b >= 32 && b < 127 ? String.fromCharCode(b) : ".")))));
    }
    grid.replaceChildren(...rows);
    say();
  };
  body.append(
    el("div", { class: "controls" }, segmented(SAMPLES.map((s, i) => ({ value: String(i), label: s.label })), "0", (v) => show(SAMPLES[Number(v)]))),
    grid, note,
  );
  show(sample);
}

// ───────────────────────────── register ─────────────────────────────

mountWidgets({
  pixels: { title: "How many pixels does a picture need?", build: pixelsDemo },
  color: { title: "Mix a colour", build: colorDemo },
  hex: { title: "Count in hexadecimal", build: hexDemo },
  address: { title: "Where does a variable live?", build: addressDemo },
  pointer: { title: "A pointer, step by step", build: memoryDemo(POINTER) },
  string: { title: "What a string really is", build: stringDemo },
  arithmetic: { title: "p + k", build: arithmeticDemo },
  compare: { title: "Same or different?", build: compareDemo },
  copy: { title: "Copy a string", build: memoryDemo(COPY) },
  bugs: { title: "Find the memory bug", build: bugsDemo },
  binky: { title: "Pointer fun: x and y", build: memoryDemo(BINKY) },
  layout: { title: "Where everything lives", build: layoutDemo },
  swap: { title: "Swap two variables", build: memoryDemo(SWAP) },
  overflow: { title: "Type too much", build: overflowDemo },
  files: { title: "Write, append or read?", build: filesDemo },
  copyfile: { title: "Copy a file through a buffer", build: copyFileDemo },
  bytes: { title: "Look inside a file", build: bytesDemo },
});
