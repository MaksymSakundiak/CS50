/*
 * Week 5 (Data Structures): interactive widgets for the lecture page.
 * Each widget is mounted on <div data-widget="name"> in index.html.
 * graph.ts draws nodes and arrows, structures.ts records what the algorithms do,
 * stories.ts holds the step-by-step stories.
 */
import { mountWidgets } from "../assets/ts/site.js";
import { el, segmented } from "../assets/ts/dom.js";
import { memoryDemo } from "../assets/ts/memory.js";
import { storyDemo } from "../assets/ts/story.js";
import type { Step, StoryOf, View } from "../assets/ts/story.js";
import { button, CodeView, hint, memCell, panel, Player } from "../assets/ts/widgets.js";
import { GraphView } from "./graph.js";
import type { GNode, Graph, Mark } from "./graph.js";
import { graph, GROW, listNode, PREPEND, UNLOAD, variable, WALK } from "./stories.js";
import {
  DELETE_NODE, DELETE_TREE, depthSum, drawTree, drawTrie, HASHES, height, inOrder, INSERT_SORTED, INSERT_TREE, lineOf, NAMES, recordDelete, recordInsertSorted,
  recordTreeDelete, recordTreeInsert, recordTreeSearch, rotate, SEARCH_TREE, size, treeOf, trieInsert, trieNode, trieSize, trieWords, WORDS,
} from "./structures.js";
import type { ListItem, Tree } from "./structures.js";

const num = (n: number) => n.toLocaleString("en-US");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plural = (n: number, word: string) => `${num(n)} ${word}${n === 1 ? "" : "s"}`;
const shuffled = <T>(a: T[]): T[] => a.map((v): [number, T] => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
const PEOPLE = ["Ann", "Ben", "Cem", "Dan", "Eva", "Fay", "Gus", "Hal", "Ivy", "Jon"];

const listDemo = (stories: StoryOf<Graph>[]) => storyDemo(stories, () => new GraphView());

/** Picture, player, code and note for the demos where you press a button and then watch every step. */
class Stage<Scene> {
  readonly note = el("div", { class: "explain-box", style: "margin-top:0" });
  readonly code = new CodeView("");
  private steps: (Scene & Step)[] = [];
  private listing = "";
  readonly player = new Player((k) => this.show(k), 1500);

  constructor(private readonly view: View<Scene>, private readonly extra?: (s: Scene & Step) => void) {}

  private show(k: number): void {
    const s = this.steps[k];
    this.view.set(s);
    this.code.mark(s.line ? [s.line] : []);
    this.note.innerHTML = s.note;
    this.extra?.(s);
  }
  play(steps: (Scene & Step)[], listing = this.listing, autoplay = true): void {
    if (listing !== this.listing) this.code.set(listing);
    this.listing = listing;
    this.steps = steps;
    this.player.load(steps.length, autoplay);
  }
}

/** A field for a number, and what happens when you press Enter in it. */
function numberField(value: number, label: string, onEnter: () => void): { input: HTMLInputElement; read: () => number | null } {
  const input = el("input", { class: "field num-field", type: "number", inputmode: "numeric", min: 0, max: 99, value, "aria-label": label });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") onEnter(); });
  return { input, read: () => { const n = Math.round(Number(input.value)); return input.value.trim() && n >= 0 && n <= 99 ? n : null; } };
}

// ───────────────────────────── one behaviour, two insides ─────────────────────────────

function adtDemo(body: HTMLElement): void {
  const CAPACITY = 5;
  let kind = "queue";
  let inside = "array";
  let items: { name: string; address: string }[] = []; // the one who came first is first
  let front = 0;
  let count = 0;
  const line = el("div", { class: "line-up" });
  const cells = el("div", { class: "mem" });
  const view = new GraphView();
  const facts = el("div", { class: "hint mono", style: "margin:0;white-space:pre" });
  const note = el("div", { class: "explain-box" });
  const nextName = () => PEOPLE[count % PEOPLE.length];

  const render = (message: string) => {
    const queue = kind === "queue";
    const order = queue ? items : [...items].reverse(); // whoever leaves next comes first
    line.replaceChildren(...(order.length
      ? order.map((p, i) => el("span", { class: `person ${i === 0 ? "next" : ""}` }, p.name, i === 0 ? el("small", {}, "next") : null))
      : [el("span", { class: "muted" }, "nobody")]));
    add.textContent = `${queue ? "enqueue" : "push"}("${nextName()}")`;
    remove.textContent = queue ? "dequeue()" : "pop()";
    remove.disabled = !items.length;
    const array = inside === "array";
    cells.hidden = !array;
    view.root.hidden = array;
    if (array) {
      const at = (i: number) => (queue ? items[(i - front + CAPACITY) % CAPACITY] : items[i]);
      const who = queue ? front : items.length - 1;
      cells.replaceChildren(...Array.from({ length: CAPACITY }, (_, i) => memCell(at(i)?.name ?? "", `[${i}]`, items.length && i === who ? "on" : "")));
      facts.textContent = queue ? `front = ${front}   size = ${items.length}` : `size = ${items.length}`;
    } else {
      const nodes = order.map((p, i) => listNode(p.address, p.name, order[i + 1]?.address ?? "NULL", i));
      const start = order[0]?.address ?? "NULL";
      const vars = queue ? [variable("first", start, 0), variable("last", order[order.length - 1]?.address ?? "NULL", Math.max(1, order.length - 1))] : [variable("top", start, 0)];
      view.set(graph(Math.max(3, order.length), [...nodes, ...vars]));
      facts.textContent = "";
    }
    note.innerHTML = message;
  };
  const add = button("", () => {
    const queue = kind === "queue";
    const name = nextName();
    if (items.length === CAPACITY) {
      render(inside === "array" ? `${name} can't get in: the array is full, because <code>CAPACITY</code> is ${CAPACITY}.` : "Only this drawing is full. A linked list could go on for as long as there's memory.");
      return;
    }
    const place = queue ? (front + items.length) % CAPACITY : items.length;
    items.push({ name, address: `0x${(0x120 + count * 0x30).toString(16)}` });
    count++;
    render(inside === "array"
      ? queue ? `${name} gets place (front + size) % ${CAPACITY} = <b>${place}</b>.` : `${name} gets place <code>people[size]</code> = <b>${place}</b>, then size goes up.`
      : queue ? `A new node at the <b>end</b>. The one that was last points to it, and so does <code>last</code>.` : "A new node at the <b>beginning</b>. That's simply prepending.");
  }, "btn sm");
  const remove = button("", () => {
    const queue = kind === "queue";
    const gone = queue ? items.shift()! : items.pop()!;
    if (queue) front = (front + 1) % CAPACITY;
    render(`<b>${gone.name}</b> is out: ${queue ? "first in, first out" : "last in, first out"}. ${inside === "array" ? (queue ? "Only <code>front</code> has changed, nobody had to move." : "Only <code>size</code> has changed.") : "The first node is removed."}`);
  });
  body.append(
    el("div", { class: "controls" },
      segmented([{ value: "queue", label: "queue" }, { value: "stack", label: "stack" }], kind, (v) => { kind = v; front = 0; render(v === "queue" ? "The same people, but now they stand in line." : "The same people, but now as a pile. Who's next?"); }),
      add, remove),
    el("div", { class: "two-col", style: "margin:0;align-items:start" },
      panel("What everybody sees", line),
      el("div", { class: "panel" },
        el("div", { class: "panel-title" }, "What's inside"),
        segmented([{ value: "array", label: "an array" }, { value: "list", label: "a linked list" }], inside, (v) => { inside = v; render("The inside is completely different. Did anything change on the left?"); }),
        el("div", { style: "height:12px" }), cells, view.root, facts)),
    note,
  );
  PEOPLE.slice(0, 3).forEach((name) => items.push({ name, address: `0x${(0x120 + count++ * 0x30).toString(16)}` }));
  render("Ann came first, then Ben, then Cem. Serve somebody, and then switch between the insides.");
}

// ───────────────────────────── a queue that goes in circles ─────────────────────────────

function ringDemo(body: HTMLElement): void {
  const CAPACITY = 6;
  const seats: string[] = Array<string>(CAPACITY).fill("");
  let front = 0;
  let count = 0;
  let people = 0;
  const ring = el("div", { class: "ring" });
  const note = el("div", { class: "explain-box", style: "margin-top:0" });
  const code = new CodeView("int end = (front + size) % CAPACITY;\npeople[end] = person;\nsize++;\n\nfront = (front + 1) % CAPACITY;\nsize--;");
  const spot = (i: number, r: number) => { const a = ((i / CAPACITY) * 2 - 0.5) * Math.PI; return { x: 150 + r * Math.cos(a), y: 130 + r * Math.sin(a) }; };
  const render = (message: string, lines: number[] = []) => {
    const free = (front + count) % CAPACITY;
    const f = spot(front, 62);
    const s = spot(front, 48);
    const turn = (front / CAPACITY) * 360;
    ring.innerHTML = `<svg viewBox="0 0 300 260" role="img" aria-label="A ring with ${CAPACITY} places, ${count} of them taken">
      ${seats.map((name, i) => { const p = spot(i, 92); const l = spot(i, 123); return `<circle class="seat ${name ? "taken" : ""} ${count && i === front ? "first" : ""} ${count < CAPACITY && i === free ? "free" : ""}" cx="${p.x}" cy="${p.y}" r="21"/><text x="${p.x}" y="${p.y}" dy=".35em" class="${count && i === front ? "inv" : ""}">${name}</text><text class="k" x="${l.x}" y="${l.y}" dy=".35em">${i}</text>`; }).join("")}
      <line x1="${s.x}" y1="${s.y}" x2="${f.x}" y2="${f.y}"/><path d="M0 0 l-5 9 h10 z" transform="translate(${f.x} ${f.y}) rotate(${turn})"/>
      <text x="150" y="121" dy=".35em">front ${front}</text><text x="150" y="141" dy=".35em">size ${count}</text></svg>`;
    enqueue.textContent = `enqueue("${PEOPLE[people % PEOPLE.length]}")`;
    enqueue.disabled = count === CAPACITY;
    dequeue.disabled = !count;
    code.mark(lines);
    note.innerHTML = message;
  };
  const enqueue = button("", () => {
    const name = PEOPLE[people++ % PEOPLE.length];
    const place = (front + count) % CAPACITY;
    const sum = front + count;
    seats[place] = name;
    count++;
    render(`${name} gets place (${front} + ${count - 1}) % ${CAPACITY} = <b>${place}</b>.${sum >= CAPACITY ? " Behind the last place we continue at 0, because it's free again." : ""}${count === CAPACITY ? " Now the queue is full." : ""}`, [1, 2, 3]);
  }, "btn sm");
  const dequeue = button("dequeue()", () => {
    const name = seats[front];
    const old = front;
    seats[front] = "";
    front = (front + 1) % CAPACITY;
    count--;
    render(`<b>${name}</b> is served. front goes from ${old} to ${front}, and everybody else stays where they are.`, [5, 6]);
  });
  body.append(
    el("div", { class: "controls" }, enqueue, dequeue),
    el("div", { class: "widget-grid" }, ring, el("div", { class: "widget-side" }, code.root, panel("What's happening", note))),
  );
  ["Ann", "Ben", "Cem", "Dan"].forEach((name, i) => { seats[i] = name; count++; people++; });
  render("Four people are waiting, and Ann is next. Serve two of them, then let more people join until somebody gets place 0.");
}

// ───────────────────────────── matching brackets ─────────────────────────────

function bracketsDemo(body: HTMLElement): void {
  const PARTNER: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  interface Moment { at: number; pile: string[]; note: string; bad?: boolean; done?: boolean }
  const input = el("input", { class: "field", value: "{[a + b] * (c - d)}", maxlength: 24, spellcheck: "false", style: "width:210px", "aria-label": "Text with brackets" });
  const row = el("div", { class: "letters" });
  const pile = el("div", { class: "stack", style: "min-height:132px" });
  const note = el("div", { class: "explain-box", style: "margin-top:0" });
  let frames: Moment[] = [];
  let text = "";
  const record = () => {
    text = input.value;
    frames = [{ at: -1, pile: [], note: "Read the characters from left to right. An opening bracket goes onto the stack." }];
    const stack: string[] = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if ("([{".includes(ch)) {
        stack.push(ch);
        frames.push({ at: i, pile: [...stack], note: `<code>${ch}</code> opens something: <b>push</b> it.` });
      } else if (PARTNER[ch]) {
        const top = stack.pop();
        if (top !== PARTNER[ch]) {
          frames.push({ at: i, pile: top ? [...stack, top] : [], bad: true, note: top ? `<code>${ch}</code> wants to close a <code>${PARTNER[ch]}</code>, but the last one that was opened is <code>${top}</code>. <b class="bool-f">They don't match.</b>` : `<code>${ch}</code> closes something, but nothing is open. <b class="bool-f">They don't match.</b>` });
          return;
        }
        frames.push({ at: i, pile: [...stack], note: `<code>${ch}</code> closes the last one that was opened: <b>pop</b> <code>${top}</code>.` });
      }
    }
    frames.push({ at: text.length, pile: stack, bad: stack.length > 0, done: !stack.length, note: stack.length ? `The text is over, but ${stack.length === 1 ? "one bracket is" : `${stack.length} brackets are`} still on the stack. <b class="bool-f">They don't match.</b>` : '<b class="bool-t">Everything matches</b>, because the stack is empty at the end.' });
  };
  const player = new Player((k) => {
    const f = frames[k];
    row.replaceChildren(...[...text].map((ch, i) => el("span", { class: `${i === f.at ? (f.bad ? "bad" : "on") : i < f.at ? "past" : ""} ${"()[]{}".includes(ch) ? "bracket" : ""}` }, ch === " " ? " " : ch)));
    pile.replaceChildren(...(f.pile.length ? f.pile.map((ch, i) => el("div", { class: `stack-frame ${i === f.pile.length - 1 ? "top" : ""}` }, el("b", {}, ch), el("small", {}, i === f.pile.length - 1 ? "top" : ""))).reverse() : [el("div", { class: "muted", style: "text-align:center;font-size:13px" }, "(empty)")]));
    note.innerHTML = f.note;
  }, 800);
  const load = (play = false) => { record(); player.load(frames.length, play); };
  input.addEventListener("input", () => load());
  body.append(
    el("div", { class: "controls" }, input, ...["([)]", "((1 + 2)", "a[i])"].map((s) => button(s, () => { input.value = s; load(true); }))),
    row, player.root,
    el("div", { class: "two-col", style: "margin:0;align-items:start" }, panel("The stack", pile), panel("What's happening", note)),
  );
  load();
}

// ───────────────────────────── growing: how often do we copy? ─────────────────────────────

function doublingDemo(body: HTMLElement): void {
  const WAYS: [string, (c: number) => number][] = [["one more place", (c) => c + 1], ["10 more places", (c) => c + 10], ["twice as many places", (c) => c * 2]];
  const slider = el("input", { type: "range", min: 1, max: 200, value: 100, "aria-label": "How many numbers" });
  const label = el("b", { class: "mono" });
  const rows = el("div", { class: "copies" });
  const note = el("div", { class: "explain-box" });
  const count = (grow: (c: number) => number, n: number) => {
    let [capacity, copies, moves] = [1, 0, 0];
    for (let s = 0; s < n; s++) if (s === capacity) { copies += s; moves++; capacity = grow(capacity); }
    return { capacity, copies, moves };
  };
  const render = () => {
    const n = Number(slider.value);
    label.textContent = String(n);
    const results = WAYS.map(([, grow]) => count(grow, n));
    const most = Math.max(...results.map((r) => r.copies), 1);
    rows.replaceChildren(...WAYS.map(([name], i) => {
      const r = results[i];
      return el("div", { class: "copies-row" },
        el("div", { class: "lane-title", style: "margin:0 0 6px" }, el("b", {}, name), el("span", { class: "muted mono" }, `${plural(r.copies, "copy").replace("copys", "copies")}`)),
        el("div", { class: "copies-bar" }, el("i", { style: `width:${Math.max((r.copies / most) * 100, r.copies ? 0.6 : 0)}%` })),
        el("small", { class: "muted" }, `moved ${plural(r.moves, "time")}, room for ${r.capacity}, ${r.capacity - n} empty`));
    }));
    const [a, , c] = results;
    note.innerHTML = n < 3 ? "Move the slider to the right." : `Adding one place each time has copied a number <b>${num(a.copies)}</b> times to store ${n}. With doubling it's ${num(c.copies)}, always fewer than 2 × ${n}. What we pay for it are ${plural(c.capacity - n, "empty place")}.`;
  };
  slider.addEventListener("input", render);
  body.append(
    hint("The array starts with room for 1 number. Whenever it's full, everything is copied into a larger one. How large should that be?"),
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "numbers to store:", label, slider)), rows, note,
  );
  render();
}

// ───────────────────────────── room for one more? ─────────────────────────────

function roomDemo(body: HTMLElement): void {
  const SIZE = 40;
  type Place = { kind: "other" | "array" | "number" | "next"; text: string } | null;
  let memory: Place[] = [];
  let arrayAt = 0;
  let numbers = 0;
  let listAt: number[] = [];
  let changed = new Set<number>();
  const address = (i: number) => `0x${(0x100 + i * 8).toString(16)}`;
  const grid = el("div", { class: "room" });
  const arrows = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  arrows.setAttribute("class", "room-arrows");
  arrows.setAttribute("aria-hidden", "true");
  const box = el("div", { class: "room-box" }, grid);
  box.append(arrows);
  const note = el("div", { class: "explain-box" });
  const freeCount = () => memory.filter((p) => !p).length;
  const gaps = (length: number) => memory.map((_, i) => i).filter((i) => i + length <= SIZE && Array.from({ length }, (_, k) => memory[i + k]).every((p) => !p));

  const drawArrows = () => {
    const outer = box.getBoundingClientRect();
    if (!outer.width) return;
    arrows.setAttribute("viewBox", `0 0 ${outer.width} ${outer.height}`);
    const at = (i: number) => { const r = grid.children[i].getBoundingClientRect(); return { left: r.left - outer.left, x: r.left - outer.left + r.width / 2, top: r.top - outer.top, bottom: r.bottom - outer.top, y: r.top - outer.top + r.height / 2, right: r.right - outer.left }; };
    arrows.innerHTML = listAt.slice(0, -1).map((from, k) => {
      const a = at(from + 1);
      const b = at(listAt[k + 1]);
      const down = b.top > a.bottom;
      const up = b.bottom < a.top;
      const y1 = down ? a.bottom : up ? a.top : a.bottom;
      const y2 = down ? b.top : up ? b.bottom : b.bottom;
      const dir = down ? 1 : up ? -1 : 1;
      const bend = down || up ? Math.max(8, Math.abs(y2 - y1) * 0.5) : 12;
      const end = down ? y2 - 6 : up ? y2 + 6 : y2 + 6;
      return `<path d="M${a.x} ${y1} C${a.x} ${y1 + dir * bend} ${b.x} ${end + (down ? -bend : bend)} ${b.x} ${end}"/><path class="tip" d="M${b.x} ${y2} l-4 ${down ? -7 : 7} h8 z"/>`;
    }).join("");
  };
  const render = (message: string) => {
    grid.replaceChildren(...memory.map((p, i) => el("div", { class: `place ${p?.kind ?? ""} ${changed.has(i) ? "fresh" : ""}` }, el("b", {}, p?.text ?? ""), el("small", {}, address(i)))));
    note.innerHTML = message;
    drawArrows();
  };
  const reset = () => {
    memory = Array<Place>(SIZE).fill(null);
    const other = (from: number, text: string) => [...text].forEach((ch, k) => (memory[from + k] = { kind: "other", text: ch }));
    other(0, "cs50");
    other(13, "hello");
    other(21, "data");
    other(29, "xyz");
    other(37, "abc");
    arrayAt = 8;
    numbers = 3;
    [1, 2, 3].forEach((n, k) => (memory[arrayAt + k] = { kind: "array", text: String(n) }));
    listAt = [5, 19, 33];
    listAt.forEach((at, k) => {
      memory[at] = { kind: "number", text: String(k + 1) };
      memory[at + 1] = { kind: "next", text: k < 2 ? address(listAt[k + 1]) : "NULL" };
    });
    changed = new Set();
    render("An <b>array</b> (blue) and a <b>linked list</b> (orange) with the same numbers. The grey places belong to other parts of the program. Add a few numbers to both.");
  };
  const growArray = () => {
    const n = numbers + 1;
    if (arrayAt + numbers < SIZE && !memory[arrayAt + numbers]) {
      memory[arrayAt + numbers] = { kind: "array", text: String(n) };
      changed = new Set([arrayAt + numbers]);
      numbers = n;
      return render(`The place right behind the array is free, so the ${n} simply goes there.`);
    }
    // the array may use its own old places only after it has been copied, so look for a completely new gap
    const spot = gaps(n)[0];
    if (spot === undefined) {
      changed = new Set();
      return render(`<b class="bool-f">No chance.</b> ${freeCount()} places are free, but nowhere ${n} <b>next to each other</b>. <code>realloc</code> would return <code>NULL</code>.`);
    }
    for (let k = 0; k < numbers; k++) memory[arrayAt + k] = null;
    for (let k = 0; k < n; k++) memory[spot + k] = { kind: "array", text: String(k + 1) };
    changed = new Set(Array.from({ length: n }, (_, k) => spot + k));
    const copied = numbers;
    arrayAt = spot;
    numbers = n;
    render(`Something else is behind the array. So everything has to <b>move</b> to ${address(spot)}: ${plural(copied, "number")} copied, and then the ${n} is added.`);
  };
  const growList = () => {
    const free = gaps(2);
    if (!free.length) {
      changed = new Set();
      return render("No two free places next to each other are left, and a node needs two: one for the number and one for the address.");
    }
    const spot = free[Math.floor(Math.random() * free.length)];
    const last = listAt[listAt.length - 1];
    memory[last + 1] = { kind: "next", text: address(spot) };
    memory[spot] = { kind: "number", text: String(listAt.length + 1) };
    memory[spot + 1] = { kind: "next", text: "NULL" };
    listAt.push(spot);
    changed = new Set([last + 1, spot, spot + 1]);
    render(`Any gap will do. The new node is at ${address(spot)}, and the one before it gets this address. <b>Nothing was copied.</b>`);
  };
  new ResizeObserver(drawArrows).observe(box);
  body.append(
    el("div", { class: "controls" }, button("array: add a number", growArray, "btn sm"), button("list: add a number", growList, "btn sm"), button("↺ Start again", reset)),
    box,
    el("div", { class: "legend", html: '<span><i class="k-array"></i>array</span><span><i class="k-list"></i>list: number and address of the next node</span><span><i class="k-other"></i>something else</span>' }),
    note,
  );
  reset();
}

// ───────────────────────────── follow the arrows ─────────────────────────────

function arrowsDemo(body: HTMLElement): void {
  const A = ["0x123", "0x456", "0x789"];
  interface Expression { code: string; type: string; value: string; note: string; list?: Mark; marks?: Partial<GNode>[]; bad?: boolean }
  const through = (k: number, more: Partial<GNode>): Partial<GNode>[] => A.map((_, i) => (i < k ? { nextMark: "read" } : i === k ? more : {}));
  const ALL: Expression[] = [
    { code: "list", type: "node *", value: "0x123", list: "good", note: "A pointer: the <b>address</b> of the first node, not the node itself." },
    { code: "*list", type: "node", value: "{1, 0x456}", list: "read", marks: [{ mark: "good", nextMark: "good" }], note: "Go to this address. What you find there is the whole node with both of its fields." },
    { code: "(*list).number", type: "int", value: "1", list: "read", marks: [{ mark: "good" }], note: "First go there, then take the field <code>number</code>. Correct, but not nice to read." },
    { code: "list->number", type: "int", value: "1", list: "read", marks: [{ mark: "good" }], note: "Exactly the same. The arrow in the code is the arrow in the picture!" },
    { code: "*list.number", type: "", value: "doesn't compile", list: "bad", bad: true, note: "The dot is stronger than the star, so C reads <code>*(list.number)</code>. But <code>list</code> is a pointer, and a pointer has no fields. clang asks: <i>did you mean to use '->'?</i>" },
    { code: "list->next", type: "node *", value: "0x456", list: "read", marks: [{ nextMark: "good" }], note: "The field <code>next</code> of the first node. That's the address of the <b>second</b> node." },
    { code: "list->next->number", type: "int", value: "2", list: "read", marks: through(1, { mark: "good" }), note: "Two arrows in the code, two arrows in the picture." },
    { code: "list->next->next->next", type: "node *", value: "NULL", list: "read", marks: through(2, { nextMark: "good" }), note: "The <code>next</code> of the last node. Looking at it is fine …" },
    { code: "list->next->next->next->number", type: "", value: "segmentation fault", list: "read", bad: true, marks: through(2, { nextMark: "bad" }), note: "… but going there isn't. There's no node at <code>NULL</code>. That's why every loop checks for <code>NULL</code> first." },
  ];
  const view = new GraphView();
  const kv = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box" });
  const chips = ALL.map((x, i) => button(x.code, () => show(i), "btn ghost sm mono"));
  const show = (i: number) => {
    const x = ALL[i];
    chips.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    const nodes = A.map((a, k) => listNode(a, String(k + 1), A[k + 1] ?? "NULL", k, x.marks?.[k]));
    view.set(graph(3, [...nodes, variable("list", A[0], 0, x.list)]), true);
    kv.innerHTML = `<dt>type</dt><dd>${x.type || "–"}</dd><dt>value</dt><dd>${x.bad ? `<span class="tag bad">${x.value}</span>` : `<b>${x.value}</b>`}</dd>`;
    note.innerHTML = x.note;
  };
  body.append(el("div", { class: "controls expressions" }, ...chips), view.root, kv, note);
  show(3);
}

// ───────────────────────────── insert and delete in a linked list ─────────────────────────────

/** New nodes get addresses that are all over the place, like in real life. */
function addressMaker(): () => string {
  const taken = ["0x123", "0x456", "0x789", "0x2a0", "0x610", "0x1f8", "0x550", "0x3c8", "0x098", "0x6e0"];
  let k = 0;
  return () => taken[k++ % taken.length];
}

function sortedDemo(body: HTMLElement): void {
  const MAX = 5;
  let fresh = addressMaker();
  let items: ListItem[] = [];
  const view = new GraphView();
  const stage = new Stage<Graph>(view);
  const insert = () => {
    const n = field.read();
    if (n === null) return void (stage.note.innerHTML = "Type a whole number from 0 to 99.");
    if (items.length === MAX) return void (stage.note.innerHTML = "This drawing is full (the list isn't). Start again with an empty one.");
    const r = recordInsertSorted(items, { address: fresh(), n });
    items = r.items;
    stage.play(r.steps);
    field.input.value = String(Math.floor(Math.random() * 100));
  };
  const reset = (numbers: number[]) => {
    fresh = addressMaker();
    items = numbers.map((n) => ({ address: fresh(), n }));
    const nodes = items.map((it, k) => listNode(it.address, String(it.n), items[k + 1]?.address ?? "NULL", k));
    stage.play([{ line: 0, note: items.length ? "Insert a number, and watch which of the four cases it is." : "An empty list. Whatever you insert is case 1.", ...graph(Math.max(3, items.length), [...nodes, variable("list", items[0]?.address ?? "NULL", 0)], 3) }], INSERT_SORTED, false);
  };
  const field = numberField(5, "Number to insert", insert);
  body.append(
    el("div", { class: "controls" }, field.input, button("Insert", insert, "btn sm"), button("2 → 8", () => reset([2, 8])), button("empty list", () => reset([]))),
    view.root, stage.player.root,
    el("div", { class: "widget-grid long-code" }, stage.code.root, panel("What's happening", stage.note)),
  );
  reset([2, 8]);
}

function removeDemo(body: HTMLElement): void {
  let items: ListItem[] = [];
  const view = new GraphView();
  const stage = new Stage<Graph>(view);
  const remove = () => {
    const n = field.read();
    if (n === null) return void (stage.note.innerHTML = "Type a whole number from 0 to 99.");
    const r = recordDelete(items, n);
    items = r.items;
    stage.play(r.steps);
  };
  const reset = () => {
    const fresh = addressMaker();
    items = [1, 2, 3, 4].map((n) => ({ address: fresh(), n }));
    stage.play([{ line: 0, note: "Delete a number from the middle, then the first one, then one that doesn't exist.", ...graph(4, [...items.map((it, k) => listNode(it.address, String(it.n), items[k + 1]?.address ?? "NULL", k)), variable("list", items[0].address, 0)]) }], DELETE_NODE, false);
  };
  const field = numberField(3, "Number to delete", remove);
  body.append(
    el("div", { class: "controls" }, field.input, button("Delete", remove, "btn sm"), button("↺ 1 2 3 4", reset)),
    view.root, stage.player.root,
    el("div", { class: "widget-grid long-code" }, stage.code.root, panel("What's happening", stage.note)),
  );
  reset();
}

// ───────────────────────────── array or list: count the steps ─────────────────────────────

function versusDemo(body: HTMLElement): void {
  const ROWS: [string, (n: number) => number, (n: number) => number][] = [
    ["get the number at index i", () => 1, (n) => n],
    ["search, unsorted", (n) => n, (n) => n],
    ["search, sorted", (n) => Math.floor(Math.log2(n)) + 1, (n) => n],
    ["insert at the beginning", (n) => n + 1, () => 1],
    ["add at the end (there's room)", () => 1, (n) => n],
    ["insert or delete, when you're already there", (n) => n, () => 1],
  ];
  const slider = el("input", { type: "range", min: 1, max: 6, step: 1, value: 3, "aria-label": "How many numbers" });
  const label = el("b", { class: "mono" });
  const table = el("div", { class: "mini-table wrap-first" });
  const render = () => {
    const n = 10 ** Number(slider.value);
    label.textContent = num(n);
    const cell = (mine: number, other: number) => `<td class="${mine < other ? "wins" : ""}">${num(mine)}${mine < other ? " ✓" : ""}</td>`;
    table.innerHTML = `<table><thead><tr><th>steps in the worst case</th><th>array</th><th>linked list</th></tr></thead><tbody>${ROWS.map(([name, a, b]) => `<tr><td>${name}</td>${cell(a(n), b(n))}${cell(b(n), a(n))}</tr>`).join("")}</tbody></table>`;
  };
  slider.addEventListener("input", render);
  body.append(el("div", { class: "controls" }, el("label", { class: "ctl" }, "n =", label, slider)), table);
  render();
}

// ───────────────────────────── trees: the vocabulary ─────────────────────────────

function treeDemo(body: HTMLElement): void {
  const root = treeOf([4, 2, 6, 1, 3, 8, 7, 9])!;
  const all = inOrder(root);
  const parentOf = (t: Tree) => all.find((p) => p.left === t || p.right === t) ?? null;
  const depthOf = (t: Tree): number => { const p = parentOf(t); return p ? 1 + depthOf(p) : 0; };
  const kv = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box" });
  const view = new GraphView((id) => show(all.find((t) => t.id === id)!));
  const names = (t: (Tree | null)[]) => t.filter((x) => x !== null).map((x) => x.n).join(" and ");
  const show = (t: Tree) => {
    const parent = parentOf(t);
    const below = new Set(inOrder(t).map((x) => x.id));
    view.set(drawTree(root, 4, {
      mark: (x) => (x === t ? "new" : x === parent ? "read" : below.has(x.id) ? "good" : ""),
      link: (a, b) => (below.has(a.id) && below.has(b.id) ? "good" : ""),
    }));
    const kids = names([t.left, t.right]);
    kv.innerHTML = `<dt>parent</dt><dd>${parent ? parent.n : "none"}</dd><dt>children</dt><dd>${kids || "none"}</dd><dt>depth</dt><dd>${depthOf(t)}</dd><dt>its subtree</dt><dd>${plural(size(t), "node")}, height ${height(t)}</dd>`;
    note.innerHTML = t === root
      ? `<b>${t.n} is the root</b>, the only node without a parent. Its subtree is the whole tree.`
      : !kids ? `<b>${t.n} is a leaf</b>, because it has no children. Its subtree is just the node itself.`
        : `${t.n} is a child of ${parent!.n} and the parent of ${kids}. Together with everything below it, it's a <b>tree of its own</b>, and ${t.n} is the root of that one.`;
  };
  body.append(
    hint("Click any node."), view.root,
    el("div", { class: "legend", style: "margin-bottom:14px", html: '<span><i class="k-mov"></i>the node</span><span><i class="k-read"></i>its parent</span><span><i class="k-fin"></i>everything below it</span>' }),
    kv, note,
  );
  show(root.right!);
}

// ───────────────────────────── visiting every node ─────────────────────────────

const visitCode = (order: string) => {
  const parts: Record<string, string> = { node: '    printf("%i ", root->number);', left: "    visit(root->left);", right: "    visit(root->right);" };
  return `void visit(node *root)\n{\n    if (root == NULL)\n    {\n        return;\n    }\n${order.split(" ").map((k) => parts[k]).join("\n")}\n}`;
};
const LEVEL_CODE = `enqueue(&q, root);
while (q.size > 0)
{
    node *n = dequeue(&q);
    printf("%i ", n->number);
    if (n->left != NULL)
    {
        enqueue(&q, n->left);
    }
    if (n->right != NULL)
    {
        enqueue(&q, n->right);
    }
}`;

function visitDemo(body: HTMLElement): void {
  interface Visit extends Graph { waiting: string[]; printed: string }
  const ORDERS: Record<string, string> = { pre: "node left right", in: "left node right", post: "left right node" };
  const root = treeOf([4, 2, 6, 1, 3, 5, 7])!;
  const waiting = el("div", { class: "line-up small" });
  const waitingPanel = el("div", { class: "panel" }, el("div", { class: "panel-title" }, ""), waiting);
  const out = el("pre", { class: "terminal" });
  const record = (kind: string): (Visit & Step)[] => {
    const steps: (Visit & Step)[] = [];
    const done = new Set<Tree>();
    let printed = "";
    const code = kind === "level" ? LEVEL_CODE : visitCode(ORDERS[kind]);
    const snap = (now: Tree | null, mark: Mark, line: number, list: Tree[], note: string) => steps.push({ ...drawTree(root, 3, { mark: (t) => (t === now ? mark : done.has(t) ? "good" : "") }), line, note, printed, waiting: list.map((t) => String(t.n)) });
    if (kind === "level") {
      const queue = [root];
      snap(root, "read", 1, queue, "The root is the first one in the queue.");
      while (queue.length) {
        const t = queue.shift()!;
        printed += `${t.n} `;
        const kids = [t.left, t.right].filter((x) => x !== null);
        snap(t, "new", 5, queue, `${t.n} is at the front: take it out of the queue and print it.`);
        done.add(t);
        queue.push(...kids);
        if (kids.length) snap(t, "read", lineOf(LEVEL_CODE, "enqueue(&q, n->right)"), queue, `Its children ${kids.map((k) => k.n).join(" and ")} go to the <b>end</b> of the queue, behind everybody from the current level.`);
      }
      snap(null, "", 0, [], "The queue is empty, so every level has been printed, from the top to the bottom.");
      return steps;
    }
    const calls: Tree[] = [];
    const say: Record<string, string> = { node: "", left: "the left subtree", right: "the right subtree" };
    const visit = (t: Tree) => {
      calls.push(t);
      const isLeaf = !t.left && !t.right;
      ORDERS[kind].split(" ").forEach((part, i) => {
        if (part === "node") {
          printed += `${t.n} `;
          snap(t, "new", lineOf(code, "printf"), calls, `${i === 0 ? "First of all" : isLeaf ? "No children, so" : i === 1 ? `The left subtree of ${t.n} is done. Now` : `Both subtrees of ${t.n} are done. Now`} print <b>${t.n}</b>.`);
          done.add(t);
        } else {
          const child = part === "left" ? t.left : t.right;
          if (child) {
            snap(t, done.has(t) ? "good" : "read", lineOf(code, `root->${part}`), calls, `${t.n} calls <code>visit</code> for ${say[part]} (${child.n}), and waits.`);
            visit(child);
          }
        }
      });
      calls.pop();
    };
    visit(root);
    snap(null, "", 0, [], { pre: "Each node comes <b>before</b> everything below it. That's the right order for copying a tree.", in: "In a search tree, in-order gives you the numbers <b>sorted</b>.", post: "Each node comes <b>after</b> everything below it. That's the right order for <code>free</code>." }[kind]!);
    return steps;
  };
  const view = new GraphView();
  const stage = new Stage<Visit>(view, (s) => {
    waiting.replaceChildren(...(s.waiting.length ? s.waiting.map((n) => el("span", { class: "person" }, n)) : [el("span", { class: "muted" }, "empty")]));
    out.textContent = s.printed || " ";
  });
  const load = (kind: string) => {
    waitingPanel.firstElementChild!.textContent = kind === "level" ? "The queue (front on the left)" : "Calls on the stack (newest on the right)";
    stage.play(record(kind), kind === "level" ? LEVEL_CODE : visitCode(ORDERS[kind]), false);
  };
  body.append(
    el("div", { class: "controls" }, segmented([{ value: "pre", label: "pre-order" }, { value: "in", label: "in-order" }, { value: "post", label: "post-order" }, { value: "level", label: "level-order" }], "in", load)),
    view.root, stage.player.root,
    el("div", { class: "widget-grid" }, stage.code.root, el("div", { class: "widget-side" }, panel("What's happening", stage.note), waitingPanel, panel("Printed so far", out))),
  );
  load("in");
}

// ───────────────────────────── a binary search tree ─────────────────────────────

function bstDemo(body: HTMLElement): void {
  const ROWS = 5;
  const MAX = 15;
  let root: Tree | null = null;
  const view = new GraphView();
  const stage = new Stage<Graph>(view);
  const act = (what: (n: number) => void) => () => {
    const n = field.read();
    if (n === null) stage.note.innerHTML = "Type a whole number from 0 to 99.";
    else what(n);
  };
  const insert = act((n) => {
    if (size(root) >= MAX) return void (stage.note.innerHTML = `${MAX} nodes are enough for this drawing. Delete one, or start again.`);
    const r = recordTreeInsert(root, n, ROWS);
    root = r.root;
    stage.play(r.steps, INSERT_TREE);
  });
  const search = act((n) => stage.play(recordTreeSearch(root, n, ROWS), SEARCH_TREE));
  const remove = act((n) => {
    const r = recordTreeDelete(root, n, ROWS);
    root = r.root;
    stage.play(r.steps, DELETE_TREE);
  });
  const reset = (numbers: number[], note: string) => {
    root = treeOf(numbers);
    stage.play([{ line: 0, note, ...drawTree(root, ROWS) }], SEARCH_TREE, false);
  };
  const field = numberField(5, "Number", search);
  const start = () => reset([4, 2, 6, 1, 3, 5, 7], "Smaller numbers are on the left, larger ones on the right, and that's true at <b>every</b> node. Search for the 5.");
  body.append(
    el("div", { class: "controls" }, field.input, button("Search", search, "btn sm"), button("Insert", insert), button("Delete", remove)),
    el("div", { class: "controls" }, el("span", { class: "muted", style: "font-size:13.5px" }, "Start with:"), button("4 2 6 1 3 5 7", start), button("10 random numbers", () => reset(shuffled(Array.from({ length: 99 }, (_, i) => i + 1)).slice(0, 10), "A random tree. It's rarely perfect, but it's rarely very deep either.")), button("an empty tree", () => reset([], "An empty tree is a pointer with the value <code>NULL</code>."))),
    view.root, stage.player.root,
    el("div", { class: "widget-grid" }, stage.code.root, panel("What's happening", stage.note)),
  );
  start();
}

// ───────────────────────────── balance and rotations ─────────────────────────────

function balanceDemo(body: HTMLElement): void {
  const N = 7;
  let root: Tree = treeOf([1, 2, 3, 4, 5, 6, 7])!;
  let chosen = root.id;
  let rotations = 0;
  let fromSorted = true;
  const kv = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box" });
  const view = new GraphView((id) => { chosen = id; render(); });
  const render = (message = "") => {
    const t = inOrder(root).find((x) => x.id === chosen)!;
    view.set(drawTree(root, N, { mark: (x) => (x === t ? "new" : "") }, 46));
    const h = height(root);
    kv.innerHTML = `<dt>height</dt><dd><b>${h}</b>${h === 3 ? ' <span class="tag good">✓ as low as possible</span>' : ""}</dd><dt>one search</dt><dd>${(depthSum(root) / N).toFixed(1)} steps on average</dd><dt>rotations</dt><dd>${rotations}</dd>`;
    turnLeft.disabled = !t.right;
    turnRight.disabled = !t.left;
    note.innerHTML = message || (t.right || t.left
      ? `${t.n} is selected. ${t.right ? `Rotating left lifts its right child (${t.right.n}) up.` : ""} ${t.left ? `Rotating right lifts its left child (${t.left.n}) up.` : ""}`
      : `${t.n} is a leaf, so there's no child that could be lifted up. Click another node.`);
  };
  const turn = (left: boolean) => () => {
    const t = inOrder(root).find((x) => x.id === chosen)!;
    const up = (left ? t.right : t.left)!;
    const next = rotate(root, chosen, left);
    if (!next) return;
    root = next;
    rotations++;
    const h = height(root);
    chosen = up.id;
    render(h === 3 ? `<b>Balanced, after ${plural(rotations, "rotation")}!</b>${!fromSorted ? "" : rotations === 4 ? " It's impossible with fewer." : " 4 are enough. Want to try again?"}` : `${up.n} has moved up and ${t.n} down. From left to right the order is still 1 2 3 4 5 6 7.`);
  };
  const turnLeft = button("↺ rotate left", turn(true), "btn sm");
  const turnRight = button("↻ rotate right", turn(false), "btn sm");
  const load = (numbers: number[], message: string) => {
    root = treeOf(numbers)!;
    chosen = root.id;
    rotations = 0;
    fromSorted = height(root) === N;
    render(message);
  };
  const sorted = () => load([1, 2, 3, 4, 5, 6, 7], "Each number is larger than the one before, so it always goes to the right. This <b>is</b> a search tree, but it looks like a linked list. Select a node and rotate until the height is 3.");
  body.append(
    el("div", { class: "controls" }, el("span", { class: "muted", style: "font-size:13.5px" }, "Insert in this order:"), button("1 2 3 4 5 6 7", sorted), button("4 2 6 1 3 5 7", () => load([4, 2, 6, 1, 3, 5, 7], "The middle first, then the middle of each half: a perfect tree.")), button("random", () => load(shuffled([1, 2, 3, 4, 5, 6, 7]), "A random order. That's usually fine: most of the time, the height is 4 or 5."))),
    view.root,
    el("div", { class: "controls", style: "margin-top:12px" }, turnLeft, turnRight),
    kv, note,
  );
  sorted();
}

// ───────────────────────────── hash functions ─────────────────────────────

const BUCKETS = 32;

function hashDemo(body: HTMLElement): void {
  const SETS: Record<string, { label: string; keys: string[] }> = {
    names: { label: "24 names", keys: NAMES },
    players: { label: "player1 to player100", keys: Array.from({ length: 100 }, (_, i) => `player${i + 1}`) },
    words: { label: "100 English words", keys: WORDS },
  };
  let fn = "times31";
  let set = "names";
  const input = el("input", { class: "field", value: "Mario", maxlength: 12, spellcheck: "false", autocapitalize: "off", style: "width:150px", "aria-label": "A key" });
  const code = el("code", {});
  const table = el("div", { class: "mini-table" });
  const result = el("div", { class: "explain-box", style: "margin-top:0" });
  const bars = el("div", { class: "dist" });
  const facts = el("div", { class: "explain-box" });
  const render = () => {
    const f = HASHES[fn];
    const key = input.value.replace(/[^ -~]/g, "") || "?";
    const { hash, rows } = f.run(key);
    const bucket = hash % BUCKETS;
    code.textContent = f.code;
    table.innerHTML = `<table><thead><tr><th></th><th>calculation</th><th>hash</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.ch)}</b></td><td class="mono">${r.text}</td><td class="mono">${num(r.hash)}</td></tr>`).join("")}</tbody></table>`;
    result.innerHTML = `${num(hash)} % ${BUCKETS} = <b>bucket ${bucket}</b>. ${esc(f.about)}`;
    const lists: string[][] = Array.from({ length: BUCKETS }, () => []);
    SETS[set].keys.forEach((k) => lists[f.run(k).hash % BUCKETS].push(k));
    const longest = Math.max(...lists.map((l) => l.length));
    const steps = lists.reduce((sum, l) => sum + (l.length * (l.length + 1)) / 2, 0) / SETS[set].keys.length;
    bars.replaceChildren(...lists.map((l, i) => el("div", { class: `dist-slot ${i === bucket ? "mine" : ""}`, title: `bucket ${i}: ${l.length ? l.slice(0, 12).join(", ") + (l.length > 12 ? " …" : "") : "empty"}` },
      el("span", { class: "dist-track" }, el("i", { style: `height:${(l.length / longest) * 100}%` })), el("small", {}, i % 4 === 0 ? i : ""))));
    facts.innerHTML = `<b>${lists.filter((l) => l.length).length} of ${BUCKETS}</b> buckets are used. The longest list has <b>${plural(longest, "key")}</b>, and finding a key takes <b>${steps.toFixed(2)} steps</b> on average.`;
  };
  input.addEventListener("input", render);
  const pick = (options: Record<string, string>, start: string, change: (v: string) => void) => segmented(Object.entries(options).map(([value, label]) => ({ value, label })), start, (v) => { change(v); render(); });
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "key:", input), code),
    el("div", { class: "controls" }, pick(Object.fromEntries(Object.entries(HASHES).map(([k, f]) => [k, f.name])), fn, (v) => (fn = v))),
    table, result,
    el("h4", { style: "margin:22px 0 10px" }, "How well does it spread many keys?"),
    el("div", { class: "controls" }, pick(Object.fromEntries(Object.entries(SETS).map(([k, s]) => [k, s.label])), set, (v) => (set = v))),
    bars, facts,
  );
  render();
}

// ───────────────────────────── a hash table with linked lists ─────────────────────────────

interface TableScene { buckets: { name: string; mark?: Mark }[][]; active: number }

class TableView implements View<TableScene> {
  readonly root = el("div", { class: "buckets" });
  set(s: TableScene): void {
    this.root.style.setProperty("--rows", String(Math.ceil(s.buckets.length / 2)));
    this.root.classList.toggle("many", s.buckets.length > 8);
    this.root.replaceChildren(...s.buckets.map((list, i) => el("div", { class: `bucket ${i === s.active ? "on" : ""}` },
      el("span", { class: "bucket-n" }, `[${i}]`),
      el("span", { class: "bucket-list" }, ...list.flatMap((n) => [el("i", {}, "→"), el("span", { class: `link-node ${n.mark ?? ""}` }, n.name)]), el("i", {}, "→"), el("span", { class: "null" }, "NULL")))));
  }
}

function tableDemo(body: HTMLElement): void {
  const MAX = 24;
  let k = 8;
  let fn = "times31";
  let buckets: string[][] = [];
  const left = () => NAMES.filter((n) => !buckets.flat().includes(n));
  const view = new TableView();
  const stats = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box", style: "margin-top:0" });
  let steps: (TableScene & { note: string })[] = [];
  const player = new Player((i) => { view.set(steps[i]); note.innerHTML = steps[i].note; }, 1200);
  const hash = (name: string) => HASHES[fn].run(name).hash;
  const scene = (active = -1, mark?: (name: string, at: number, bucket: number) => Mark): TableScene => ({ active, buckets: buckets.map((list, b) => list.map((name, at) => ({ name, mark: mark?.(name, at, b) ?? "" }))) });
  const play = (s: typeof steps, autoplay = true) => {
    steps = s;
    player.load(s.length, autoplay);
    const n = buckets.flat().length;
    const average = n ? buckets.reduce((sum, l) => sum + (l.length * (l.length + 1)) / 2, 0) / n : 0;
    stats.innerHTML = `<dt>names n</dt><dd>${n}</dd><dt>buckets k</dt><dd>${k}</dd><dt>load factor n/k</dt><dd><b>${(n / k).toFixed(2)}</b></dd><dt>longest list</dt><dd>${Math.max(0, ...buckets.map((l) => l.length))}</dd><dt>one search</dt><dd>${average.toFixed(1)} steps on average</dd>`;
    grow.disabled = k >= 16;
  };
  const where = (name: string) => `<code>hash("${esc(name)}")</code> is ${num(hash(name))}, and ${num(hash(name))} % ${k} = <b>${hash(name) % k}</b>.`;
  const read = () => input.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 10);
  const insert = () => {
    const name = read();
    if (!name) return void (note.innerHTML = "Type a name first.");
    const b = hash(name) % k;
    const before = { ...scene(b), note: `${where(name)} Go straight to this bucket.` };
    if (buckets[b].includes(name)) return play([before, { ...scene(b, (n) => (n === name ? "read" : "")), note: `${esc(name)} is already here. Each key exists only once.` }]);
    if (buckets.flat().length >= MAX) return void (note.innerHTML = "This drawing is full. Start again with an empty table.");
    const collision = buckets[b].length > 0;
    buckets[b].unshift(name);
    play([before, { ...scene(b, (n) => (n === name ? "new" : "")), note: collision ? `The bucket isn't empty: a <b>collision</b>. No problem, ${esc(name)} is simply <b>prepended</b> to the list.` : `The bucket was empty. Now it's a list with one node.` }]);
    input.value = left()[Math.floor(Math.random() * left().length)] ?? "";
  };
  const search = () => {
    const name = read();
    if (!name) return void (note.innerHTML = "Type a name first.");
    const b = hash(name) % k;
    const s = [{ ...scene(b), note: `${where(name)} All the other buckets don't matter.` }];
    const at = buckets[b].indexOf(name);
    buckets[b].slice(0, at === -1 ? undefined : at + 1).forEach((n, i) => s.push({ ...scene(b, (_, j, c) => (c === b && j === i ? (n === name ? "good" : "read") : "")), note: n === name ? `There's ${esc(name)}, after ${plural(i + 1, "step")}.` : `${esc(n)}? No, go on.` }));
    if (at === -1) s.push({ ...scene(b), note: `The end of the list: <b>${esc(name)} isn't in the table</b>. We know that after ${plural(buckets[b].length, "comparison")}, although there are ${plural(buckets.flat().length, "name")}.` });
    play(s);
  };
  const rebuild = (names: string[]) => {
    buckets = Array.from({ length: k }, () => []);
    names.forEach((n) => buckets[hash(n) % k].unshift(n));
  };
  const grow = button("twice as many buckets", () => {
    const old = scene();
    const names = buckets.flat();
    const were = new Map(names.map((n) => [n, hash(n) % k]));
    k *= 2;
    rebuild(names);
    const moved = names.filter((n) => hash(n) % k !== were.get(n)).length;
    play([{ ...old, note: "The lists are getting long, so we make a new array with twice as many buckets." }, { ...scene(-1, (n) => (hash(n) % k !== were.get(n) ? "new" : "")), note: `The capacity has changed, so <code>hash % capacity</code> has to be calculated again for <b>every</b> name. ${plural(moved, "name")} moved to another bucket.` }]);
  });
  const input = el("input", { class: "field", value: "Yoshi", maxlength: 10, spellcheck: "false", autocapitalize: "off", style: "width:130px", "aria-label": "A name" });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") insert(); });
  const reset = (names: string[], buckets_: number, message: string) => {
    k = buckets_;
    rebuild(names);
    play([{ ...scene(), note: message }], false);
  };
  const fill = () => reset(NAMES.slice(0, 7), 8, "Seven names in eight buckets, and two of the buckets have more than one name already. Search for Yoshi, the last one in its list. Then insert a few more.");
  body.append(
    el("div", { class: "controls" }, input, button("Insert", insert, "btn sm"), button("Search", search), grow),
    el("div", { class: "controls" }, segmented([["first", "first letter"], ["length", "length"], ["times31", "times 31"]].map(([value, label]) => ({ value, label })), fn, (v) => { fn = v; const names = buckets.flat(); rebuild(names); play([{ ...scene(), note: `The same names, but now spread by <b>${HASHES[v].name}</b>.` }], false); }), button("↺ 7 names", fill), button("↺ empty", () => reset([], 8, "An empty table: eight buckets, eight empty lists."))),
    view.root, player.root,
    el("div", { class: "two-col", style: "margin:0;align-items:start" }, panel("What's happening", note), panel("How full is it?", stats)),
  );
  fill();
}

// ───────────────────────────── linear probing ─────────────────────────────

function probingDemo(body: HTMLElement): void {
  const SIZE = 11;
  type Slot = { n: number | null; deleted?: boolean };
  let slots: Slot[] = [];
  interface Moment { slots: Slot[]; at: number; mark: string; tried: number[]; note: string }
  let frames: Moment[] = [];
  const row = el("div", { class: "probe" });
  const note = el("div", { class: "explain-box" });
  const player = new Player((k) => {
    const f = frames[k];
    row.replaceChildren(...f.slots.map((s, i) => el("div", { class: `probe-slot ${s.n === null ? (s.deleted ? "deleted" : "empty") : ""} ${i === f.at ? f.mark : f.tried.includes(i) ? "tried" : ""}` }, el("b", {}, s.n ?? (s.deleted ? "✕" : "")), el("small", {}, i))));
    note.innerHTML = f.note;
  }, 1100);
  const copy = () => slots.map((s) => ({ ...s }));
  /** Goes from place to place until the number or an empty place is found. */
  const walk = (n: number, out: Moment[]) => {
    const home = n % SIZE;
    const tried: number[] = [];
    let firstFree = -1;
    for (let i = 0; i < SIZE; i++) {
      const p = (home + i) % SIZE;
      const s = slots[p];
      const start = i === 0 ? `${n} % ${SIZE} = ${home}. ` : "";
      if (s.n === n) return { at: p, free: firstFree, tried, start };
      if (s.n === null && firstFree === -1) firstFree = p;
      if (s.n === null && !s.deleted) return { at: -1, free: firstFree, tried, start, end: p };
      out.push({ slots: copy(), at: p, mark: "read", tried: [...tried], note: s.deleted ? `${start}Place ${p} is marked as <b>deleted</b>: something was here, so go on.` : `${start}Place ${p} is taken by ${s.n}, so try the next one.` });
      tried.push(p);
    }
    return { at: -1, free: firstFree, tried, start: "" };
  };
  const play = (f: Moment[], autoplay = true) => { frames = f; player.load(f.length, autoplay); };
  const act = (what: (n: number, f: Moment[]) => void) => () => {
    const n = field.read();
    if (n === null) return void (note.innerHTML = "Type a whole number from 0 to 99.");
    const f: Moment[] = [];
    what(n, f);
    play(f);
  };
  const insert = act((n, f) => {
    const r = walk(n, f);
    if (r.at !== -1) return void f.push({ slots: copy(), at: r.at, mark: "good", tried: r.tried, note: `${r.start}${n} is already at place ${r.at}.` });
    if (r.free === -1) return void f.push({ slots: copy(), at: -1, mark: "", tried: r.tried, note: "All places are taken. A real table would have grown long before." });
    slots[r.free] = { n };
    f.push({ slots: copy(), at: r.free, mark: "new", tried: r.tried, note: `${r.start}Place ${r.free} is free, so ${n} goes there.${r.tried.length ? ` It had to step aside ${plural(r.tried.length, "time")}.` : ""}` });
  });
  const search = act((n, f) => {
    const r = walk(n, f);
    f.push(r.at !== -1
      ? { slots: copy(), at: r.at, mark: "good", tried: r.tried, note: `${r.start}Found at place ${r.at} after ${plural(r.tried.length + 1, "step")}.` }
      : { slots: copy(), at: r.end ?? -1, mark: "bad", tried: r.tried, note: r.end === undefined ? `We've seen all the places: no ${n}.` : `${r.start}Place ${r.end} is <b>empty</b>. If ${n} were in the table, it would be here at the latest. So it isn't.` });
  });
  const remove = act((n, f) => {
    const r = walk(n, f);
    if (r.at === -1) return void f.push({ slots: copy(), at: r.end ?? -1, mark: "bad", tried: r.tried, note: `There's no ${n} in the table.` });
    slots[r.at] = { n: null, deleted: true };
    f.push({ slots: copy(), at: r.at, mark: "bad", tried: r.tried, note: `${n} is gone, but its place isn't simply empty. It's marked with ✕, so that a search doesn't stop here too early.` });
  });
  const field = numberField(37, "Number", insert);
  const reset = () => {
    slots = Array.from({ length: SIZE }, () => ({ n: null }));
    [15, 26, 8, 20].forEach((n) => { const r = walk(n, []); slots[r.free] = { n }; });
    play([{ slots: copy(), at: -1, mark: "", tried: [], note: "15 and 26 both wanted place 4, so 26 moved on to 5. Insert 37, delete 26, and then search for 37." }], false);
  };
  body.append(
    el("div", { class: "controls" }, field.input, button("Insert", insert, "btn sm"), button("Search", search), button("Delete", remove), button("↺ Start again", reset)),
    row, note, player.root,
  );
  reset();
}

// ───────────────────────────── a trie ─────────────────────────────

function trieDemo(body: HTMLElement): void {
  let root = trieNode("/");
  const view = new GraphView();
  const answers = el("div", { class: "line-up small" });
  const kv = el("dl", { class: "kv" });
  const note = el("div", { class: "explain-box", style: "margin-top:0" });
  const input = el("input", { class: "field", value: "TO", maxlength: 8, spellcheck: "false", autocapitalize: "characters", style: "width:140px;text-transform:uppercase", "aria-label": "Letters" });
  const read = () => input.value.toUpperCase().replace(/[^A-Z]/g, "");
  const render = (message = "") => {
    const letters = read();
    const path = [root.id];
    let t = root;
    let stopped = -1;
    for (let i = 0; i < letters.length; i++) {
      const next = t.kids.get(letters[i]);
      if (!next) { stopped = i; break; }
      t = next;
      path.push(t.id);
    }
    const end = stopped !== -1 || !letters ? "" : t.word ? "word" : "path";
    view.set(drawTrie(root, path, end));
    const words = stopped === -1 ? trieWords(t, letters) : [];
    answers.replaceChildren(...(words.length ? words.map((w) => el("span", { class: "person" }, w)) : [el("span", { class: "muted" }, "nothing")]));
    const nodes = trieSize(root);
    const all = trieWords(root, "");
    const plain = all.reduce((sum, w) => sum + w.length + 1, 0);
    kv.innerHTML = `<dt>words</dt><dd>${all.length}</dd><dt>nodes</dt><dd>${nodes} × 216 bytes = <b>${num(nodes * 216)} bytes</b></dd><dt>as plain strings</dt><dd>${plain} bytes</dd>`;
    note.innerHTML = message || (!letters ? "Type some letters."
      : stopped !== -1 ? `<b>${letters[stopped]}</b> is <code>NULL</code> ${stopped ? `after ${letters.slice(0, stopped)}` : "at the root"}. So no word starts with ${letters}, and we know that after ${plural(stopped + 1, "step")}.`
        : t.word ? `<b class="bool-t">${letters} is a word</b>, because a word ends at this node (the double ring). ${plural(letters.length, "letter")}, ${plural(letters.length, "step")}.`
          : `The path exists, but <b>no word ends here</b>. So ${letters} isn't a word, only the beginning of one.`);
  };
  const add = () => {
    const word = read();
    if (!word) return render("Type a word first.");
    const before = trieSize(root);
    const trial = trieNode("/");
    [...trieWords(root, ""), word].forEach((w) => trieInsert(trial, w));
    if (drawTrie(trial, [], "").cols > 9) return render("This drawing is full. Start again with a smaller trie.");
    const existed = trieWords(root, "").includes(word);
    trieInsert(root, word);
    const made = trieSize(root) - before;
    render(existed ? `${word} is in the trie already.` : made ? `${word}: ${made < word.length ? `the first ${plural(word.length - made, "letter")} existed already, so ` : ""}<b>${plural(made, "new node")}</b>.` : `${word}: no new node at all. Only the mark "a word ends here" is new.`);
  };
  const reset = (words: string[]) => {
    root = trieNode("/");
    words.forEach((w) => trieInsert(root, w));
    input.value = "TO";
    render();
  };
  input.addEventListener("input", () => render());
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
  const start = ["TOM", "TOAD", "TOADETTE", "MAX", "MARIO"];
  body.append(
    el("div", { class: "controls" }, el("label", { class: "ctl" }, "search:", input), button("Add this word", add, "btn sm"), button("↺ Start again", () => reset(start))),
    view.root,
    el("div", { class: "two-col", style: "margin:14px 0 0;align-items:start" }, el("div", { class: "widget-side" }, panel("What's happening", note), panel("Autocomplete: words that start like this", answers)), panel("What it costs", kv)),
  );
  reset(start);
}

// ───────────────────────────── how many steps? ─────────────────────────────

function stepsDemo(body: HTMLElement): void {
  const LETTERS = 8;
  const ROWS: [string, string, (n: number) => number][] = [
    ["array", "O(n)", (n) => (n + 1) / 2],
    ["linked list", "O(n)", (n) => (n + 1) / 2],
    ["sorted array", "O(log n)", (n) => Math.max(1, Math.log2(n + 1) - 1)],
    ["balanced tree", "O(log n)", (n) => Math.max(1, Math.log2(n + 1) - 1)],
    ["trie", "O(1)", () => LETTERS],
    ["hash table", "O(1)", () => 1.5],
  ];
  const TOP = 6; // the axis ends at 10^6
  const slider = el("input", { type: "range", min: 1, max: 6, step: 0.05, value: 3, "aria-label": "How many names" });
  const label = el("b", { class: "mono" });
  const plot = el("div", { class: "dots" });
  const note = el("div", { class: "explain-box" });
  const dots = ROWS.map(() => el("i", {}));
  const values = ROWS.map(() => el("span", { class: "dots-value" }));
  plot.append(
    ...ROWS.map(([name, o], i) => el("div", { class: "dots-row" }, el("span", { class: "dots-name" }, el("b", {}, name), el("small", {}, o)), el("span", { class: "dots-track" }, dots[i], values[i]))),
    el("div", { class: "dots-row dots-axis" }, el("span", {}), el("span", { class: "dots-track" }, ...Array.from({ length: TOP / 2 + 1 }, (_, i) => el("small", { style: `left:${((i * 2) / TOP) * 100}%` }, num(10 ** (i * 2)))))),
  );
  const render = () => {
    const n = Math.round(10 ** Number(slider.value));
    label.textContent = num(n);
    ROWS.forEach(([, , steps], i) => {
      const s = steps(n);
      const at = (Math.log10(s) / TOP) * 100;
      dots[i].style.left = `${at}%`;
      values[i].style.left = `${at}%`;
      values[i].classList.toggle("before", at > 62);
      values[i].textContent = `${s < 10 ? s.toFixed(s % 1 ? 1 : 0) : num(Math.round(s))} step${s === 1 ? "" : "s"}`;
    });
    note.innerHTML = `To find one of ${num(n)} names, you look at ${num(Math.round((n + 1) / 2))} of them on average if they're unsorted, and at about ${Math.max(1, Math.round(Math.log2(n + 1) - 1))} with binary search or a balanced tree. A trie takes one step per letter (here ${LETTERS}), and a hash table that grows in time 1 or 2. <b>Those two don't depend on n at all.</b>`;
  };
  slider.addEventListener("input", render);
  body.append(el("div", { class: "controls" }, el("label", { class: "ctl" }, "names:", label, slider)), plot, hint("Each line on the scale is 100 times as many steps as the one before."), note);
  render();
}

// ───────────────────────────── register ─────────────────────────────

mountWidgets({
  adt: { title: "One behaviour, two insides", build: adtDemo },
  ring: { title: "A queue that goes in circles", build: ringDemo },
  brackets: { title: "Do the brackets match?", build: bracketsDemo },
  grow: { title: "An array that has to grow", build: memoryDemo(GROW) },
  doubling: { title: "How often do we have to copy?", build: doublingDemo },
  arrows: { title: "Follow the arrows", build: arrowsDemo },
  room: { title: "Room for one more?", build: roomDemo },
  prepend: { title: "Prepending, step by step", build: listDemo(PREPEND) },
  walk: { title: "Walking through a list", build: listDemo(WALK) },
  sorted: { title: "Insert in sorted order", build: sortedDemo },
  remove: { title: "Delete a node", build: removeDemo },
  unload: { title: "Give all the nodes back", build: listDemo(UNLOAD) },
  versus: { title: "Array or linked list: count the steps", build: versusDemo },
  tree: { title: "Who's who in a tree", build: treeDemo },
  visit: { title: "Visit every node", build: visitDemo },
  bst: { title: "A binary search tree", build: bstDemo },
  balance: { title: "Keep your balance", build: balanceDemo },
  hash: { title: "Six ways to turn a word into a number", build: hashDemo },
  table: { title: "A hash table with linked lists", build: tableDemo },
  probing: { title: "Linear probing: just take the next place", build: probingDemo },
  trie: { title: "A tree of letters", build: trieDemo },
  steps: { title: "How many steps to find a name?", build: stepsDemo },
});
