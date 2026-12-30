/*
 * Week 3 (Algorithms): interactive widgets for the lecture page.
 * Each widget is mounted on <div data-widget="name"> in index.html.
 * The sorting algorithms themselves are in sorts.ts.
 */
import { mountWidgets } from "../assets/ts/site.js";
import { el, segmented } from "../assets/ts/dom.js";
import { CodeView, panel, term } from "../assets/ts/widgets.js";
import { ALGORITHMS, MERGE_CODE, mergeTree } from "./sorts.js";
import type { AlgorithmKey, Frame, TreeFrame } from "./sorts.js";

// ───────────────────────────── shared helpers ─────────────────────────────

const START = [6, 3, 8, 5, 2, 7, 4, 1]; // the same numbers as in the .c files
const hint = (html: string) => el("p", { class: "hint", html });
const button = (label: string, onClick: () => void, cls = "btn ghost sm") => {
  const b = el("button", { class: cls, type: "button" }, label);
  b.addEventListener("click", onClick);
  return b;
};

function shuffled(values: number[]): number[] {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const oneTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

type InputKind = "random" | "nearly" | "sorted" | "reversed" | "few";
function makeInput(kind: InputKind, n: number): number[] {
  const sorted = oneTo(n);
  if (kind === "random") return shuffled(sorted);
  if (kind === "reversed") return sorted.reverse();
  if (kind === "few") return shuffled(sorted.map((v) => Math.ceil((Math.ceil((v * 4) / n) * n) / 4)));
  if (kind === "nearly") {
    for (let i = 2; i < n - 1; i += Math.max(4, Math.floor(n / 6))) [sorted[i], sorted[i + 1]] = [sorted[i + 1], sorted[i]];
  }
  return sorted;
}

/** Back / step / play / scrub controls for a recording of `count` frames. */
class Player {
  readonly root: HTMLElement;
  private k = 0;
  private count = 1;
  private timer = 0;
  private speed = 1;
  private readonly back = button("←", () => this.stopAt(this.k - 1));
  private readonly next = button("Step →", () => this.stopAt(this.k + 1), "btn sm");
  private readonly playBtn = button("▶ Play", () => (this.timer ? this.stop() : this.play()));
  private readonly range = el("input", { type: "range", min: 0, max: 0, value: 0, "aria-label": "Position in the recording" });
  private readonly label = el("span", { class: "mono muted player-count" });

  constructor(private readonly show: (k: number) => void, private readonly delay = 900) {
    this.back.setAttribute("aria-label", "One step back");
    this.range.addEventListener("input", () => this.stopAt(Number(this.range.value)));
    const speed = segmented([{ value: "1", label: "1×" }, { value: "4", label: "4×" }], "1", (v) => {
      this.speed = Number(v);
      if (this.timer) { this.stop(); this.play(); }
    });
    this.root = el("div", { class: "player" }, this.back, this.next, this.playBtn, speed, this.range, this.label);
  }
  load(count: number): void {
    this.count = count;
    this.range.max = String(count - 1);
    this.stopAt(0);
  }
  private stopAt(k: number): void {
    this.stop();
    this.go(k);
  }
  private go(k: number): void {
    this.k = Math.max(0, Math.min(this.count - 1, k));
    this.range.value = String(this.k);
    this.label.textContent = `${this.k + 1}/${this.count}`;
    this.back.disabled = this.k === 0;
    this.next.disabled = this.k === this.count - 1;
    this.show(this.k);
  }
  private stop(): void {
    clearInterval(this.timer);
    this.timer = 0;
    this.playBtn.textContent = "▶ Play";
  }
  private play(): void {
    if (this.k === this.count - 1) this.go(0);
    this.playBtn.textContent = "❚❚ Pause";
    this.timer = window.setInterval(() => {
      this.go(this.k + 1);
      if (this.k === this.count - 1) this.stop();
    }, this.delay / this.speed);
  }
}

/** An array as bars. With labels: value and index under each bar, for the step-by-step demos. */
class Bars {
  readonly root: HTMLElement;
  private slots: { slot: HTMLElement; fill: HTMLElement; value: HTMLElement; tag: HTMLElement; drawn: string }[] = [];
  private max = 1;
  constructor(private readonly labels: boolean) {
    this.root = el("div", { class: labels ? "bars labelled" : "bars", role: "img", "aria-label": "Bars being sorted" });
  }
  reset(n: number, max: number): void {
    this.max = max;
    this.slots = Array.from({ length: n }, (_, i) => {
      const fill = el("i");
      const value = el("b");
      const tag = el("span", { class: "tag-line" });
      const slot = el("div", { class: "bar-slot" }, el("div", { class: "bar-track" }, fill), this.labels ? value : null, this.labels ? el("small", {}, `[${i}]`) : null, this.labels ? tag : null);
      return { slot, fill, value, tag, drawn: "" };
    });
    this.root.replaceChildren(...this.slots.map((s) => s.slot));
  }
  set(f: Frame): void {
    this.slots.forEach((s, i) => {
      const { slot, fill, value, tag } = s;
      const role = f.compare.includes(i) ? "cmp" : f.moved.includes(i) ? "mov" : f.special.includes(i) ? "spe" : f.done.includes(i) ? "fin" : "";
      const out = f.range && !f.done.includes(i) && (i < f.range[0] || i > f.range[1]);
      const drawn = `${role} ${out} ${f.a[i]} ${f.tags[i] ?? ""}`;
      if (drawn === s.drawn) return; // most bars don't change from one frame to the next
      s.drawn = drawn;
      slot.className = `bar-slot ${role}${out ? " out" : ""}`;
      fill.style.height = `${(f.a[i] / this.max) * 100}%`;
      if (this.labels) {
        value.textContent = String(f.a[i]);
        tag.textContent = f.tags[i] ?? "";
      }
    });
    if (this.labels) this.root.setAttribute("aria-label", `Array: ${f.a.join(", ")}`);
  }
}

const barLegend = (special: string) => el("div", { class: "legend", html: `<span><i class="k-cmp"></i>comparing</span><span><i class="k-mov"></i>just moved</span><span><i class="k-spe"></i>${special}</span><span><i class="k-fin"></i>in its final place</span>` });

// ───────────────────────────── linear against binary search ─────────────────────────────

function searchDemo(body: HTMLElement): void {
  const SORTED = [3, 8, 12, 17, 21, 26, 34, 41, 50, 58, 63, 72, 80, 91, 99];
  const MIXED = [50, 12, 91, 3, 63, 26, 80, 41, 17, 99, 8, 72, 34, 58, 21];
  let data = SORTED;
  let target = 50;
  interface Look { at: number; low: number; high: number; found: boolean }
  let linear: Look[] = [];
  let binary: Look[] = [];
  const rows = [el("div", { class: "doors" }), el("div", { class: "doors" })];
  const status = [el("span", { class: "muted" }), el("span", { class: "muted" })];
  const note = el("div", { class: "explain-box" });
  const select = el("select", { class: "field", "aria-label": "Number to look for" }, ...[...SORTED, 42].map((v) => el("option", { value: v, selected: v === target }, v === 42 ? "42 (not there)" : String(v))));

  const draw = (row: HTMLElement, looks: Look[], k: number, narrows: boolean) => {
    const seen = looks.slice(0, k);
    const cur = seen[seen.length - 1];
    const over = k >= looks.length;
    row.replaceChildren(...data.map((v, i) => {
      const opened = seen.some((l) => l.at === i);
      const found = Boolean(cur?.found && cur.at === i);
      let gone = false;
      if (narrows && cur && !found) {
        const right = data[cur.at] < target;
        gone = i < (right ? cur.at + 1 : cur.low) || i > (right ? cur.high : cur.at - 1);
      }
      return el("div", { class: `door ${opened ? "open" : ""} ${found ? "found" : ""} ${gone && !opened ? "gone" : ""} ${cur?.at === i && !over ? "now" : ""}` }, el("b", {}, opened ? v : ""), el("small", {}, `[${i}]`));
    }));
  };
  const say = (looks: Look[], k: number) => {
    const n = Math.min(k, looks.length);
    const last = looks[looks.length - 1];
    return `${n} door${n === 1 ? "" : "s"} opened${k >= looks.length ? (last.found ? ", found ✓" : ", not found ✗") : ""}`;
  };
  const show = (k: number) => {
    draw(rows[0], linear, k, false);
    draw(rows[1], binary, k, true);
    status[0].textContent = say(linear, k);
    status[1].textContent = say(binary, k);
    const there = data.includes(target);
    const missed = there && !binary[binary.length - 1].found;
    if (k === 0) note.innerHTML = `Looking for <b>${target}</b> behind 15 closed doors. Both searches open one door per step.`;
    else if (k < binary.length) {
      const v = data[binary[k - 1].at];
      note.innerHTML = `Binary search opened the middle door: ${v}. ${target} is ${target > v ? "larger, so it ignores everything to the <b>left</b>" : "smaller, so it ignores everything to the <b>right</b>"}.`;
    } else if (missed) note.innerHTML = `Binary search says "not found", but ${target} <b>is</b> there! It threw away the wrong half, because this array isn't sorted.`;
    else if (k < linear.length) note.innerHTML = `Binary search is finished after ${binary.length} door${binary.length === 1 ? "" : "s"}. Linear search is still walking.`;
    else note.innerHTML = `Linear search: <b>${linear.length}</b>. Binary search: <b>${binary.length}</b>. ${linear.length < binary.length ? "This time linear search was lucky." : "With 15 doors, binary search never needs more than 4."}`;
  };
  const player = new Player(show, 800);
  const start = () => {
    linear = [];
    for (let i = 0; i < data.length; i++) {
      linear.push({ at: i, low: 0, high: 14, found: data[i] === target });
      if (data[i] === target) break;
    }
    binary = [];
    for (let low = 0, high = data.length - 1; low <= high;) {
      const at = low + Math.floor((high - low) / 2);
      binary.push({ at, low, high, found: data[at] === target });
      if (data[at] === target) break;
      if (target < data[at]) high = at - 1;
      else low = at + 1;
    }
    player.load(Math.max(linear.length, binary.length) + 1);
  };
  select.addEventListener("change", () => { target = Number(select.value); start(); });
  const seg = segmented([{ value: "sorted", label: "sorted" }, { value: "mixed", label: "not sorted" }], "sorted", (v) => { data = v === "sorted" ? SORTED : MIXED; start(); });
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "Look for", select), seg),
    el("div", { class: "lane-title" }, el("b", {}, "Linear search"), status[0]), rows[0],
    el("div", { class: "lane-title" }, el("b", {}, "Binary search"), status[1]), rows[1],
    note, player.root,
  );
  start();
}

// ───────────────────────────── growth of running times ─────────────────────────────

function growthDemo(body: HTMLElement): void {
  const curves: { name: string; f: (n: number) => number; cls: string }[] = [
    { name: "n²", f: (n) => n * n, cls: "s1" },
    { name: "n log n", f: (n) => n * Math.log2(n), cls: "s2" },
    { name: "n", f: (n) => n, cls: "s3" },
    { name: "log n", f: (n) => Math.log2(n), cls: "s4" },
    { name: "1", f: () => 1, cls: "s5" },
  ];
  let max = 50;
  let n = 20;
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag: string, attrs: Record<string, string | number>, text = "") => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    if (text) e.textContent = text;
    return e;
  };
  const svg = s("svg", { class: "growth", role: "img", "aria-label": "Steps needed for n elements: n squared grows fastest, then n log n, n, log n and constant" });
  const table = el("table", {});
  const label = el("b", { class: "mono" });
  const slider = el("input", { type: "range", min: 1, max, value: n, "aria-label": "n, the number of elements" });
  const fmt = (v: number) => (v < 100 && !Number.isInteger(v) ? v.toFixed(1) : Math.round(v).toLocaleString("en-US"));
  let toX = (v: number) => v;
  let fromX = (v: number) => v;

  const render = () => {
    const W = Math.max(280, svg.parentElement?.clientWidth || 640);
    const H = 300;
    const [L, R, T, B] = [46, 66, 12, 34];
    const top = max * Math.log2(max) * 1.08;
    toX = (v) => L + ((v - 1) / (max - 1)) * (W - L - R);
    fromX = (px) => 1 + ((px - L) / (W - L - R)) * (max - 1);
    const y = (v: number) => H - B - (Math.min(v, top) / top) * (H - T - B);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", String(H));
    const parts: Element[] = [];
    const tick = max === 10 ? 10 : max === 50 ? 100 : 5000;
    for (let v = 0; v < top; v += tick) {
      parts.push(s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? "grid" : "axis" }));
      parts.push(s("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", class: "tick" }, v.toLocaleString("en-US")));
    }
    [1, max / 2, max].forEach((v) => parts.push(s("text", { x: toX(v), y: H - B + 18, "text-anchor": "middle", class: "tick" }, `n = ${v}`)));
    const ends: { c: (typeof curves)[number]; x: number; y: number; anchor: string }[] = [];
    curves.forEach((c) => {
      const pts: string[] = [];
      let lastX = 1;
      for (let k = 0; k <= 160; k++) {
        const v = 1 + (k / 160) * (max - 1);
        if (c.f(v) > top) break;
        lastX = v;
        pts.push(`${toX(v).toFixed(1)},${y(c.f(v)).toFixed(1)}`);
      }
      parts.push(s("polyline", { points: pts.join(" "), class: `curve ${c.cls}` }));
      const cut = lastX < max;
      ends.push({ c, x: cut ? toX(lastX) + 8 : W - R + 8, y: cut ? T + 10 : y(c.f(max)) + 4, anchor: "start" });
    });
    // labels at the right end must not overlap: push them apart from the bottom up
    const right = ends.filter((e) => e.x === W - R + 8).sort((a, b) => b.y - a.y);
    right.forEach((e, k) => { if (k && right[k - 1].y - e.y < 15) e.y = right[k - 1].y - 15; });
    ends.forEach((e) => parts.push(s("text", { x: e.x, y: e.y, class: "name" }, e.c.name)));
    parts.push(s("line", { x1: toX(n), x2: toX(n), y1: T, y2: H - B, class: "cross" }));
    curves.forEach((c) => { if (c.f(n) <= top) parts.push(s("circle", { cx: toX(n), cy: y(c.f(n)), r: 4.5, class: `dot ${c.cls}` })); });
    svg.replaceChildren(...parts);
    label.textContent = String(n);
    table.innerHTML = `<thead><tr>${curves.map((c) => `<th><i class="sw ${c.cls}"></i>${c.name}</th>`).join("")}</tr></thead><tbody><tr>${curves.map((c) => `<td class="mono">${fmt(c.f(n))}</td>`).join("")}</tr></tbody>`;
  };
  const setN = (v: number) => {
    n = Math.max(1, Math.min(max, Math.round(v)));
    slider.value = String(n);
    render();
  };
  slider.addEventListener("input", () => setN(Number(slider.value)));
  svg.addEventListener("pointermove", (e) => setN(fromX((e as PointerEvent).clientX - svg.getBoundingClientRect().left)));
  const seg = segmented([10, 50, 1000].map((v) => ({ value: String(v), label: `up to ${v.toLocaleString("en-US")}` })), String(max), (v) => {
    max = Number(v);
    slider.max = v;
    setN(max * 0.4);
  });
  const holder = el("div", {}, svg as unknown as HTMLElement);
  body.append(
    hint("Steps needed for <b>n</b> elements. Move over the chart or drag the slider, then zoom out and see which lines flatten."),
    el("div", { class: "controls" }, seg, el("label", { class: "ctl" }, "n =", label, slider)),
    holder,
    el("div", { class: "table-wrap", style: "margin:14px 0 0" }, table),
  );
  render();
  new ResizeObserver(render).observe(holder);
}

// ───────────────────────────── two arrays against an array of structs ─────────────────────────────

function structsDemo(body: HTMLElement): void {
  const PEOPLE = [{ name: "Kelly", number: "617-555-0101" }, { name: "David", number: "617-555-0102" }, { name: "John", number: "949-555-0103" }, { name: "Alex", number: "212-555-0104" }];
  const right = (name: string) => PEOPLE.find((p) => p.name === name)!.number;
  let names = PEOPLE.map((p) => p.name);
  const numbers = PEOPLE.map((p) => p.number);
  let people = [...PEOPLE];
  let sorted = false;
  const select = el("select", { class: "field", "aria-label": "Name to look up" }, ...PEOPLE.map((p) => el("option", {}, p.name)));
  const left = el("table", {});
  const rightT = el("table", {});
  const outs = [el("div", {}), el("div", {})];
  const note = el("div", { class: "explain-box" });
  const render = () => {
    const name = select.value;
    const at = [names.indexOf(name), people.findIndex((p) => p.name === name)];
    const got = [numbers[at[0]], people[at[1]].number];
    const row = (cells: string[], on: boolean) => `<tr class="${on ? "cur" : ""}">${cells.map((c) => `<td class="mono">${c}</td>`).join("")}</tr>`;
    left.innerHTML = `<thead><tr><th></th><th>names[i]</th><th>numbers[i]</th></tr></thead><tbody>${names.map((x, i) => row([String(i), x, numbers[i]], i === at[0])).join("")}</tbody>`;
    rightT.innerHTML = `<thead><tr><th></th><th>.name</th><th>.number</th></tr></thead><tbody>${people.map((p, i) => row([String(i), p.name, p.number], i === at[1])).join("")}</tbody>`;
    got.forEach((g, k) => {
      const ok = g === right(name);
      outs[k].innerHTML = `<span class="tag ${ok ? "good" : "bad"}">${ok ? "✓ right" : "✗ wrong person!"}</span> <span class="mono">${g}</span>`;
    });
    note.innerHTML = sorted
      ? "Only <code>names</code> was sorted, so its indexes don't match <code>numbers</code> any more. A <code>person</code> moves as <b>one unit</b>, so name and number can't be separated."
      : "At first both versions work. Now sort the names.";
    sortBtn.textContent = sorted ? "↺ Undo the sorting" : "Sort by name";
  };
  const sortBtn = button("Sort by name", () => {
    sorted = !sorted;
    names = PEOPLE.map((p) => p.name);
    people = [...PEOPLE];
    if (sorted) {
      names.sort();
      people.sort((a, b) => (a.name < b.name ? -1 : 1));
    }
    render();
  }, "btn sm");
  select.addEventListener("change", render);
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "Look up", select), sortBtn),
    el("div", { class: "two-col", style: "margin:0" }, panel("two separate arrays", el("div", { class: "mini-table" }, left), outs[0]), panel("one array of structs", el("div", { class: "mini-table" }, rightT), outs[1])),
    note,
  );
  render();
}

// ───────────────────────────── one sorting algorithm, step by step ─────────────────────────────

function sorter(key: AlgorithmKey, special: string, kinds: [InputKind, string][] = [["sorted", "Sorted"], ["reversed", "Reversed"], ["random", "Shuffle"]], extra?: (body: HTMLElement) => (f: Frame) => void) {
  return (body: HTMLElement): void => {
    const algorithm = ALGORITHMS[key];
    const bars = new Bars(true);
    const code = new CodeView(algorithm.code);
    const stats = el("dl", { class: "kv" });
    const note = el("div", { class: "explain-box", style: "margin-top:0" });
    const holder = el("div", {});
    const drawExtra = extra?.(holder);
    let frames: Frame[] = [];
    const player = new Player((k) => {
      const f = frames[k];
      bars.set(f);
      code.mark(f.line ? [f.line] : []);
      stats.innerHTML = `<dt>comparisons</dt><dd>${f.comparisons}</dd><dt>writes</dt><dd>${f.writes}</dd>`;
      note.innerHTML = f.note;
      drawExtra?.(f);
    });
    const load = (input: number[]) => {
      frames = algorithm.run(input);
      bars.reset(input.length, Math.max(...input));
      player.load(frames.length);
    };
    body.append(
      el("div", { class: "controls" }, el("span", { class: "muted", style: "font-size:13.5px" }, "Start with:"), button("6 3 8 5 2 7 4 1", () => load(START)), ...kinds.map(([kind, name]) => button(name, () => load(makeInput(kind, 8))))),
      bars.root, barLegend(special), holder, player.root,
      el("div", { class: "widget-grid" }, code.root, el("div", { style: "display:grid;gap:12px" }, panel("What's happening", note), panel("Counted so far", stats))),
    );
    load(START);
  };
}

/** The heap's array drawn as the tree it stands for. */
function heapTree(holder: HTMLElement): (f: Frame) => void {
  const tree = el("div", { class: "heap-tree" });
  holder.append(tree);
  return (f) => {
    const n = f.a.length;
    const levels: HTMLElement[] = [];
    // the branches: one line from every node that's still in the heap to its parent, behind the circles
    const spot = (i: number) => {
      const level = Math.floor(Math.log2(i + 1));
      return { x: ((i - (2 ** level - 1) + 0.5) / 2 ** level) * 100, y: level * 48 + 16 };
    };
    const lines = f.a.map((_, i) => {
      if (i === 0 || f.done.includes(i)) return "";
      const [a, b] = [spot(i), spot(Math.floor((i - 1) / 2))];
      return `<line x1="${a.x}%" y1="${a.y}" x2="${b.x}%" y2="${b.y}"/>`;
    });
    const branches = el("div", { class: "heap-lines", html: `<svg width="100%" height="100%" aria-hidden="true">${lines.join("")}</svg>` });
    for (let first = 0; first < n; first = 2 * first + 1) {
      const width = first + 1;
      const row = el("div", { class: "heap-row", style: `grid-template-columns:repeat(${width},1fr)` });
      for (let i = first; i < first + width; i++) {
        const role = i >= n ? "none" : f.compare.includes(i) ? "cmp" : f.moved.includes(i) ? "mov" : f.done.includes(i) ? "fin" : "";
        row.append(el("span", { class: `heap-node ${role}` }, el("b", {}, i < n ? f.a[i] : "")));
      }
      levels.push(row);
    }
    tree.replaceChildren(branches, ...levels);
  };
}

// ───────────────────────────── recursion and the call stack ─────────────────────────────

function stackDemo(body: HTMLElement): void {
  const withBase = `void draw(int n)
{
    if (n <= 0)
    {
        return;
    }
    draw(n - 1);
    for (int i = 0; i < n; i++)
    {
        printf("#");
    }
    printf("\\n");
}`;
  const withoutBase = `void draw(int n)
{
    draw(n - 1);
    for (int i = 0; i < n; i++)
    {
        printf("#");
    }
    printf("\\n");
}`;
  interface Moment { stack: { n: number; state: string }[]; line: number; out: string; note: string }
  const LIMIT = 9;
  let base = true;
  let n = 4;
  let frames: Moment[] = [];
  const code = new CodeView(withBase);
  const stackBox = el("div", { class: "stack" });
  const out = term();
  const note = el("div", { class: "explain-box" });
  const nLabel = el("b", { class: "mono" });
  const slider = el("input", { type: "range", min: 1, max: 5, value: n, "aria-label": "n" });

  const record = () => {
    frames = [];
    const stack: { n: number; state: string }[] = [];
    let text = "";
    const snap = (line: number, message: string) => frames.push({ stack: stack.map((x) => ({ ...x })), line, out: text, note: message });
    if (!base) {
      for (let k = n; stack.length < LIMIT; k--) {
        stack.push({ n: k, state: "waiting" });
        snap(3, `<code>draw(${k})</code> calls <code>draw(${k - 1})</code> before doing anything else. ${k <= 0 ? "Nothing tells it to stop!" : ""}`);
      }
      snap(3, "The stack is full. In a real program that takes thousands of calls, and then: <b>segmentation fault</b>. This is a <b>stack overflow</b>.");
      return;
    }
    const call = (k: number): void => {
      const me = { n: k, state: "running" };
      stack.push(me);
      if (k <= 0) {
        me.state = "base case";
        snap(5, "<code>n</code> is 0: the <b>base case</b>. Return without calling anything.");
        stack.pop();
        return;
      }
      snap(7, `<code>draw(${k})</code> can't print yet. First it needs a pyramid of height ${k - 1}, so it calls <code>draw(${k - 1})</code> and waits.`);
      me.state = "waiting";
      call(k - 1);
      me.state = "printing";
      text += "#".repeat(k) + "\n";
      snap(12, `<code>draw(${k - 1})</code> has returned. Now <code>draw(${k})</code> continues where it stopped, and prints its own row of ${k}.`);
      stack.pop();
    };
    call(n);
    snap(0, "The stack is empty again, and the pyramid is finished. Notice that the <b>smallest</b> row was printed first, although <b>the largest call came first</b>.");
  };
  const player = new Player((k) => {
    const f = frames[k];
    code.mark(f.line ? [f.line] : []);
    const crashed = !base && k === frames.length - 1;
    stackBox.classList.toggle("full", crashed);
    stackBox.replaceChildren(...f.stack.map((x) => el("div", { class: `stack-frame ${x.state === "waiting" ? "" : "top"}` }, el("b", {}, `draw(${x.n})`), el("small", {}, x.state))).reverse(), el("div", { class: "stack-frame main" }, el("b", {}, "main"), el("small", {}, f.stack.length ? "waiting" : "running")));
    out.textContent = f.out + (crashed ? "zsh: segmentation fault  ./recursion" : "");
    note.innerHTML = f.note;
  }, 1100);
  const load = () => {
    nLabel.textContent = String(n);
    record();
    player.load(frames.length);
  };
  slider.addEventListener("input", () => { n = Number(slider.value); load(); });
  const seg = segmented([{ value: "yes", label: "with base case" }, { value: "no", label: "without" }], "yes", (v) => {
    base = v === "yes";
    code.set(base ? withBase : withoutBase);
    load();
  });
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "draw(n), n =", nLabel, slider), seg),
    player.root,
    el("div", { class: "widget-grid" }, code.root, el("div", { style: "display:grid;gap:12px" }, panel("The stack (newest call on top)", stackBox), panel("Terminal", out))),
    note,
  );
  load();
}

// ───────────────────────────── merge sort ─────────────────────────────

function mergeDemo(body: HTMLElement): void {
  const tree = el("div", { class: "merge-tree" });
  const code = new CodeView(MERGE_CODE);
  const note = el("div", { class: "explain-box", style: "margin-top:0" });
  const stats = el("dl", { class: "kv" });
  const names = ["n numbers", "halves", "quarters", "single numbers"];
  let frames: TreeFrame[] = [];
  const player = new Player((k) => {
    const f = frames[k];
    tree.replaceChildren(...f.rows.map((row, depth) => el("div", { class: "merge-level" }, el("span", { class: "merge-name" }, names[depth]), el("div", { class: "merge-row" }, ...row.map((c) => el("span", { class: `merge-cell ${c ? `on ${c.state} ${c.first ? "first" : ""}` : ""}` }, c?.v ?? ""))))));
    code.mark([f.line]);
    note.innerHTML = f.note;
    stats.innerHTML = `<dt>comparisons</dt><dd>${f.comparisons}</dd><dt>calls</dt><dd>${f.calls}</dd>`;
  });
  const load = (input: number[]) => {
    frames = mergeTree(input);
    player.load(frames.length);
  };
  body.append(
    el("div", { class: "controls" }, el("span", { class: "muted", style: "font-size:13.5px" }, "Start with:"), button("6 3 8 5 2 7 4 1", () => load(START)), button("Sorted", () => load(oneTo(8))), button("Shuffle", () => load(shuffled(oneTo(8))))),
    tree,
    el("div", { class: "legend", html: '<span><i class="k-cmp"></i>comparing</span><span><i class="k-mov"></i>just merged</span><span><i class="k-fin"></i>sorted part</span>' }),
    player.root,
    el("div", { class: "widget-grid" }, code.root, el("div", { style: "display:grid;gap:12px" }, panel("What's happening", note), panel("Counted so far", stats))),
  );
  load(START);
}

// ───────────────────────────── counting sort ─────────────────────────────

const memCell = (value: string, label: string, cls = "") => el("div", { class: `mem-cell ${cls}`.trim() }, el("span", { class: "v" }, value), el("span", { class: "k" }, label));

function countingDemo(body: HTMLElement): void {
  const MAX = 5;
  let input = [4, 1, 3, 4, 0, 2, 1, 4];
  interface Moment { at: number; bucket: number; counts: number[]; out: number[]; phase: 1 | 2; note: string }
  let frames: Moment[] = [];
  const rows = [el("div", { class: "mem" }), el("div", { class: "mem" }), el("div", { class: "mem" })];
  const note = el("div", { class: "explain-box" });
  const record = () => {
    const counts = Array<number>(MAX + 1).fill(0);
    const out: number[] = [];
    frames = [{ at: -1, bucket: -1, counts: [...counts], out: [], phase: 1, note: "Phase 1: walk through the numbers once and count each value. No number is ever compared with another." }];
    input.forEach((v, i) => {
      counts[v]++;
      frames.push({ at: i, bucket: v, counts: [...counts], out: [], phase: 1, note: `<code>numbers[${i}]</code> is ${v}, so <code>counts[${v}]++</code>. The value itself is the index.` });
    });
    counts.forEach((c, v) => {
      if (!c) {
        frames.push({ at: -1, bucket: v, counts: [...counts], out: [...out], phase: 2, note: `Phase 2: there's no ${v}, so write nothing.` });
        return;
      }
      for (let k = 0; k < c; k++) out.push(v);
      frames.push({ at: -1, bucket: v, counts: [...counts], out: [...out], phase: 2, note: `Phase 2: <code>counts[${v}]</code> is ${c}, so write ${v} ${c === 1 ? "once" : `${c} times`}.` });
    });
    frames.push({ at: -1, bucket: -1, counts: [...counts], out: [...out], phase: 2, note: `Sorted with <b>0 comparisons</b>: ${input.length} numbers were counted and ${MAX + 1} counters were read.` });
  };
  const player = new Player((k) => {
    const f = frames[k];
    rows[0].replaceChildren(...input.map((v, i) => memCell(String(v), `[${i}]`, i === f.at ? "on" : "")));
    rows[1].replaceChildren(...f.counts.map((c, v) => memCell(String(c), `[${v}]`, v === f.bucket ? "on" : "")));
    rows[2].replaceChildren(...input.map((_, i) => memCell(i < f.out.length ? String(f.out[i]) : " ", `[${i}]`, i < f.out.length && f.out[i] === f.bucket ? "on" : "")));
    note.innerHTML = f.note;
  });
  const load = (values: number[]) => {
    input = values;
    record();
    player.load(frames.length);
  };
  body.append(
    el("div", { class: "controls" }, button("New numbers from 0 to 5", () => load(Array.from({ length: 8 }, () => Math.floor(Math.random() * (MAX + 1)))))),
    ...["numbers", "counts", "sorted"].map((name, k) => el("div", { class: "mem-row" }, el("span", { class: "name" }, name), rows[k])),
    note, player.root,
  );
  load(input);
}

// ───────────────────────────── radix sort ─────────────────────────────

function radixDemo(body: HTMLElement): void {
  const PLACES = ["ones", "tens", "hundreds"];
  interface Moment { list: number[]; taken: number; buckets: number[][]; place: number; note: string }
  let frames: Moment[] = [];
  const list = el("div", { class: "radix-list" });
  const buckets = el("div", { class: "radix-buckets" });
  const note = el("div", { class: "explain-box" });
  const digits = (v: number, place: number) => {
    const text = String(v).padStart(3, "0");
    const at = 2 - place;
    return `${text.slice(0, at)}<u>${text[at]}</u>${text.slice(at + 1)}`;
  };
  const record = (input: number[]) => {
    frames = [];
    let cur = [...input];
    for (let place = 0; place < 3; place++) {
      const b: number[][] = Array.from({ length: 10 }, () => []);
      const snap = (taken: number, message: string) => frames.push({ list: [...cur], taken, buckets: b.map((x) => [...x]), place, note: message });
      snap(0, `Pass ${place + 1}: look only at the <b>${PLACES[place]}</b>.`);
      cur.forEach((v, i) => {
        const d = Math.floor(v / 10 ** place) % 10;
        b[d].push(v);
        snap(i + 1, `The ${PLACES[place]} digit of ${v} is ${d}, so it goes into bucket ${d}, <b>behind</b> whatever is already there.`);
      });
      cur = b.flat();
      const after = ["sorted by their last digit", "sorted by their last two digits", "completely sorted"][place];
      frames.push({ list: [...cur], taken: 0, buckets: Array.from({ length: 10 }, () => []), place, note: `Collect the buckets from 0 to 9. The numbers are now <b>${after}</b>.` });
    }
  };
  const player = new Player((k) => {
    const f = frames[k];
    list.replaceChildren(...f.list.map((v, i) => el("span", { class: `radix-num ${i < f.taken ? "gone" : ""} ${i === f.taken - 1 ? "now" : ""}`, html: digits(v, f.place) })));
    buckets.replaceChildren(...f.buckets.map((b, d) => el("div", { class: "radix-bucket" }, el("div", {}, ...b.map((v) => el("span", { class: "radix-num", html: digits(v, f.place) }))), el("small", {}, d))));
    note.innerHTML = f.note;
  });
  const load = (input: number[]) => {
    record(input);
    player.load(frames.length);
  };
  body.append(
    el("div", { class: "controls" }, button("New numbers", () => load(Array.from({ length: 8 }, () => Math.floor(Math.random() * 1000))))),
    list, buckets, note, player.root,
  );
  load([170, 45, 75, 90, 802, 24, 2, 66]);
}

// ───────────────────────────── the race ─────────────────────────────

function raceDemo(body: HTMLElement): void {
  const N = 48;
  const order: AlgorithmKey[] = ["bubble", "selection", "insertion", "shell", "heap", "merge", "quick", "tim", "radix"];
  let kind: InputKind = "random";
  let speed = 4;
  let raf = 0;
  let clock = 0;
  let finished = 0;
  const goBtn = button("▶ Start the race", () => (raf ? stop() : start()), "btn sm");
  const lanes = order.map((key) => {
    const bars = new Bars(false);
    const result = el("span", { class: "muted mono" }, "");
    const root = el("div", { class: "race-lane" }, el("div", { class: "lane-title" }, el("b", {}, ALGORITHMS[key].name), result), bars.root);
    return { key, bars, result, root, frames: [] as Frame[], at: 0, rank: 0 };
  });
  const reset = () => {
    clock = 0;
    finished = 0;
    stop();
    const input = makeInput(kind, N);
    lanes.forEach((l) => {
      l.frames = ALGORITHMS[l.key].run(input);
      l.at = 0;
      l.rank = 0;
      l.root.classList.remove("won", "over");
      l.bars.reset(N, N);
      l.bars.set({ ...l.frames[0], a: input, compare: [], moved: [], special: [], done: [], range: null });
      l.result.textContent = "0";
    });
  };
  const tick = () => {
    clock += speed;
    const total = (l: (typeof lanes)[number]) => l.frames[l.frames.length - 1].steps;
    // whoever needs fewer steps is ranked first, even if both finish on the same tick
    const arriving = lanes.filter((l) => !l.rank && total(l) <= clock).sort((a, b) => total(a) - total(b));
    lanes.forEach((l) => {
      if (l.rank) return;
      while (l.at < l.frames.length - 1 && l.frames[l.at + 1].steps <= clock) l.at++;
      l.bars.set(l.frames[l.at]);
      l.result.textContent = Math.min(clock, total(l)).toLocaleString("en-US");
    });
    arriving.forEach((l) => {
      l.rank = ++finished;
      l.root.classList.add("over");
      if (l.rank === 1) l.root.classList.add("won");
      l.result.textContent = `#${l.rank} · ${total(l).toLocaleString("en-US")} steps`;
    });
    if (finished === lanes.length) return stop();
    raf = requestAnimationFrame(tick);
  };
  const start = () => {
    if (!clock || finished === lanes.length) reset();
    goBtn.textContent = "❚❚ Pause";
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    goBtn.textContent = clock && finished < lanes.length ? "▶ Continue" : "▶ Start the race";
  };
  const input = el("select", { class: "field", "aria-label": "Starting order" }, ...([["random", "random"], ["nearly", "nearly sorted"], ["sorted", "already sorted"], ["reversed", "reversed"], ["few", "only 4 different values"]] as [InputKind, string][]).map(([v, t]) => el("option", { value: v }, t)));
  input.addEventListener("change", () => { kind = input.value as InputKind; reset(); });
  body.append(
    hint(`All nine start with the same ${N} numbers. One comparison, one look at a digit or one write is one step, and everybody gets the same number of steps per second.`),
    el("div", { class: "controls" }, goBtn, button("↺ New numbers", reset), el("label", { class: "ctl" }, "Start:", input), segmented([{ value: "1", label: "slow" }, { value: "4", label: "normal" }, { value: "12", label: "fast" }], "4", (v) => { speed = Number(v); })),
    el("div", { class: "race" }, ...lanes.map((l) => l.root)),
  );
  reset();
}

// ───────────────────────────── bogo sort ─────────────────────────────

function bogoDemo(body: HTMLElement): void {
  let n = 4;
  let a: number[] = [];
  let shuffles = 0;
  let timer = 0;
  const row = el("div", { class: "mem" });
  const info = el("dl", { class: "kv" });
  const label = el("b", { class: "mono" });
  const slider = el("input", { type: "range", min: 2, max: 8, value: n, "aria-label": "How many numbers" });
  const factorial = (k: number): number => (k <= 1 ? 1 : k * factorial(k - 1));
  const isSorted = () => a.every((v, i) => i === 0 || a[i - 1] <= v);
  const render = () => {
    const ok = isSorted();
    label.textContent = String(n);
    row.replaceChildren(...a.map((v, i) => memCell(String(v), `[${i}]`, ok ? "sorted-cell" : "")));
    info.innerHTML = `<dt>shuffles</dt><dd><b>${shuffles.toLocaleString("en-US")}</b>${ok ? ' <span class="tag good">✓ sorted!</span>' : ""}</dd><dt>expected</dt><dd>${n}! = ${factorial(n).toLocaleString("en-US")} on average</dd>`;
    once.disabled = ok || timer !== 0;
    auto.textContent = timer ? "❚❚ Stop" : ok ? "↺ Again" : "▶ Keep shuffling";
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
  };
  const reset = () => {
    stop();
    shuffles = 0;
    do a = shuffled(oneTo(n)); while (isSorted());
    render();
  };
  const shuffle = () => {
    a = shuffled(a);
    shuffles++;
  };
  const once = button("Shuffle once", () => { shuffle(); render(); });
  const auto = button("▶ Keep shuffling", () => {
    if (timer) stop();
    else {
      if (isSorted()) reset();
      const perTick = Math.max(1, Math.round(factorial(n) / 120));
      timer = window.setInterval(() => {
        for (let k = 0; k < perTick && !isSorted(); k++) shuffle();
        if (isSorted()) stop();
        render();
      }, 60);
    }
    render();
  }, "btn sm");
  slider.addEventListener("input", () => { n = Number(slider.value); reset(); });
  body.append(el("div", { class: "controls" }, el("label", { class: "ctl" }, "numbers:", label, slider), auto, once), row, info);
  reset();
}

// ───────────────────────────── guess the sort ─────────────────────────────

function mysteryDemo(body: HTMLElement): void {
  const N = 24;
  const WHY: Partial<Record<AlgorithmKey, string>> = {
    selection: "the final numbers grow from the <b>left</b>, one per round, with only one swap at the end of each round.",
    bubble: "the largest numbers travel to the <b>right</b> end, one after the other, by swapping neighbours.",
    insertion: "the left part is always in order, but not final: new numbers keep sliding into it.",
    heap: "after a messy start, the largest numbers jump from the <b>first</b> place straight to the end.",
    merge: "small sorted blocks appear, then blocks of double the size, then the whole array.",
    quick: "one pivot lands in its final place, then the parts to its left and right are handled separately.",
  };
  const keys = Object.keys(WHY) as AlgorithmKey[];
  let answer: AlgorithmKey = "selection";
  let frames: Frame[] = [];
  let k = 0;
  let timer = 0;
  let right = 0;
  let rounds = 0;
  let open = true;
  const bars = new Bars(false);
  const note = el("div", { class: "explain-box" });
  const score = el("span", { class: "mono muted" });
  const plain = (f: Frame): Frame => ({ ...f, special: [], done: [], range: null }); // the colours would give it away
  const play = () => {
    clearInterval(timer);
    k = 0;
    // about eight seconds for every algorithm, so the speed is no clue either
    const jump = Math.max(1, Math.round(frames.length / 200));
    timer = window.setInterval(() => {
      k = Math.min(frames.length - 1, k + jump);
      bars.set(plain(frames[k]));
      if (k === frames.length - 1) clearInterval(timer);
    }, 40);
  };
  const choices = keys.map((key) => button(ALGORITHMS[key].name, () => {
    if (!open) return;
    open = false;
    rounds++;
    const ok = key === answer;
    if (ok) right++;
    choices.forEach((c, i) => {
      c.disabled = true;
      if (keys[i] === answer) c.classList.add("is-right");
    });
    note.innerHTML = `<b class="${ok ? "bool-t" : "bool-f"}">${ok ? "Correct!" : "Not quite."}</b> It's <b>${ALGORITHMS[answer].name.toLowerCase()}</b>: ${WHY[answer]}`;
    score.textContent = `${right} of ${rounds} right`;
  }));
  const next = (autoplay: boolean) => {
    const pool = keys.filter((x) => x !== answer);
    answer = pool[Math.floor(Math.random() * pool.length)];
    const input = shuffled(oneTo(N));
    frames = ALGORITHMS[answer].run(input);
    open = true;
    choices.forEach((c) => { c.disabled = false; c.classList.remove("is-right"); });
    bars.reset(N, N);
    bars.set({ ...plain(frames[0]), a: input, compare: [], moved: [] });
    note.innerHTML = "Watch where the finished numbers appear, and how far they jump.";
    if (autoplay) play();
    else clearInterval(timer);
  };
  body.append(
    el("div", { class: "controls" }, button("▶ Play", play, "btn sm"), button("Next one", () => next(true)), score),
    bars.root,
    el("div", { class: "controls", style: "margin:14px 0 0" }, ...choices),
    note,
  );
  next(false);
}

// ───────────────────────────── register ─────────────────────────────

mountWidgets({
  search: { title: "Behind which door?", build: searchDemo },
  growth: { title: "How fast does the work grow?", build: growthDemo },
  structs: { title: "Sort the phone book", build: structsDemo },
  selection: { title: "Selection sort, step by step", build: sorter("selection", "smallest so far") },
  bubble: { title: "Bubble sort, step by step", build: sorter("bubble", "marked", [["sorted", "Sorted"], ["nearly", "Nearly sorted"], ["reversed", "Reversed"], ["random", "Shuffle"]]) },
  insertion: { title: "Insertion sort, step by step", build: sorter("insertion", "value in hand", [["sorted", "Sorted"], ["nearly", "Nearly sorted"], ["reversed", "Reversed"], ["random", "Shuffle"]]) },
  stack: { title: "Calls piling up", build: stackDemo },
  merge: { title: "Merge sort: split, then merge", build: mergeDemo },
  quick: { title: "Quick sort, step by step", build: sorter("quick", "pivot") },
  heap: { title: "Heap sort: an array that is a tree", build: sorter("heap", "largest", undefined, heapTree) },
  shell: { title: "Shell sort, step by step", build: sorter("shell", "value in hand") },
  counting: { title: "Counting sort: no comparisons", build: countingDemo },
  radix: { title: "Radix sort: one digit at a time", build: radixDemo },
  race: { title: "The great sorting race", build: raceDemo },
  bogo: { title: "Bogosort: feeling lucky?", build: bogoDemo },
  mystery: { title: "Guess the sort", build: mysteryDemo },
});
