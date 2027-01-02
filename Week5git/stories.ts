/* The step-by-step stories of Week 5: each moment is one line of code and what the nodes and pointers look like after it. */
import type { Block, Cell, CellState, Moment, Scene, Story, Zone } from "../assets/ts/memory.js";
import type { Step, StoryOf } from "../assets/ts/story.js";
import type { GLink, GNode, Graph, Mark } from "./graph.js";

type ListStory = StoryOf<Graph>;
type ListMoment = Graph & Step;

// ───────────── helpers for lists ─────────────

/** A pointer variable in the top row. */
export const variable = (name: string, text: string, x: number, mark: Mark = ""): GNode => ({ id: name, x, y: 0, shape: "var", label: name, text, mark });
/** A list node. Its id is its address. */
export const listNode = (address: string, text: string, next: string, x: number, more: Partial<GNode> = {}): GNode => ({ id: address, label: address, text, next, x, y: 1, shape: "node", ...more });

/** Every address that appears in a variable or in a next field becomes an arrow. */
export function graph(cols: number, nodes: GNode[], rows = 2): Graph {
  const links: GLink[] = [];
  for (const n of nodes) {
    const address = n.shape === "var" ? n.text : n.next;
    const mark = n.shape === "var" ? n.mark : n.nextMark;
    if (!address || !nodes.some((m) => m.id === address)) continue;
    links.push({ from: n.id, to: address, mark: n.state === "gone" ? "dim" : n.state === "lost" || mark === "bad" ? "bad" : mark === "new" || mark === "read" ? "hot" : "" });
  }
  return { cols, rows, nodes, links };
}

const ADDRESS = ["0x123", "0x456", "0x789"];

// ───────────── an array that has to grow (list.c) ─────────────

const c = (v: string, state: CellState = ""): Cell => ({ v, state });
const JUNK = c("?", "junk");
const pointer = (name: string, addr: string, cell: Cell, to?: string, arrow: Block["arrow"] = ""): Block => ({ id: name, name, addr, cells: [cell], to, arrow });
const HELLO: Block = { id: "H", name: "0x50c: something else", addr: "0x50c", cells: [..."hello"].map((ch) => c(ch)).concat(c("\\0", "nul")) };
const ints = (id: string, name: string, addr: string, cells: Cell[], gone = false): Block => ({ id, name, addr, cells, gone });
const heap = (...blocks: Block[]): Zone[] => [{ title: "heap", blocks }];
const main = (...blocks: Block[]): Zone[] => [{ title: "main", blocks }];
const THREE = [c("1"), c("2"), c("3")];

function growByHand(): Story {
  const scene = (list: Cell, to: string, arrow: Block["arrow"], tmp: Block | null, ...blocks: Block[]): Scene => ({
    stack: main(pointer("list", "0x7f8", list, to, arrow), ...(tmp ? [tmp] : [])),
    heap: heap(...blocks),
  });
  const L = c("0x500");
  const T = pointer("tmp", "0x7f0", c("0x540"), "T:0");
  const old = ints("L", "room for 3 ints", "0x500", THREE);
  const fresh = (cells: Cell[]) => ints("T", "room for 4 ints", "0x540", cells);
  const copied = (i: number) => [0, 1, 2, 3].map((k) => (k > i ? JUNK : c(String(k + 1), k === i ? "new" : "")));
  return {
    label: "by hand",
    code: `int *list = malloc(3 * sizeof(int));
list[0] = 1;
list[1] = 2;
list[2] = 3;

int *tmp = malloc(4 * sizeof(int));
for (int i = 0; i < 3; i++)
{
    tmp[i] = list[i];
}
tmp[3] = 4;

free(list);
list = tmp;`,
    moments: [
      { line: 1, ...scene(c("0x500", "new"), "L:0", "hot", null, ints("L", "room for 3 ints", "0x500", [JUNK, JUNK, JUNK]), HELLO), note: "<code>list</code> gets the address of 12 bytes, room for three ints." },
      { line: 4, ...scene(L, "L:0", "", null, ints("L", "room for 3 ints", "0x500", THREE.map((x) => ({ ...x, state: "new" as CellState }))), HELLO), note: "1, 2, 3. Now the array is full. And there's no room behind it, because the next bytes belong to something else." },
      { line: 6, ...scene(L, "L:0", "", pointer("tmp", "0x7f0", c("0x540", "new"), "T:0", "hot"), old, HELLO, fresh([JUNK, JUNK, JUNK, JUNK])), note: "So we need a <b>new</b> block with room for four, somewhere else. It's full of garbage." },
      ...[0, 1, 2].map((i): Moment => ({ line: 9, ...scene(L, "L:0", "", T, { ...old, cells: THREE.map((x, k) => (k === i ? { ...x, state: "read" } : x)) }, HELLO, fresh(copied(i))), note: i === 0 ? "Copy the old values, one after the other. With 3 numbers that's nothing, but with a million it takes a million steps: <b>O(n)</b>." : `Copy <code>list[${i}]</code> to <code>tmp[${i}]</code>.` })),
      { line: 11, ...scene(L, "L:0", "", T, old, HELLO, fresh([...THREE, c("4", "new")])), note: "Finally there's room for the 4." },
      { line: 13, ...scene(L, "L:0", "bad", T, { ...old, gone: true }, HELLO, fresh([...THREE, c("4")])), note: "Give the old block back. Now <code>list</code> points to memory that isn't ours any more." },
      { line: 14, ...scene(c("0x540", "new"), "T:0", "hot", T, { ...old, gone: true }, HELLO, fresh([...THREE, c("4")])), note: "So <code>list</code> has to get the new address. Done: the array has \"grown\"." },
    ],
  };
}

function growWithRealloc(twice: boolean): Story {
  const scene = (list: Cell, to: string, arrow: Block["arrow"], tmp: Block | null, ...blocks: Block[]): Scene => ({
    stack: main(pointer("list", "0x7f8", list, to, arrow), ...(tmp ? [tmp] : [])),
    heap: heap(...blocks),
  });
  const L = c("0x500");
  const T = pointer("tmp", "0x7f0", c("0x540"), "T:0");
  const old = ints("L", "room for 3 ints", "0x500", THREE);
  const gone = { ...old, name: "freed by realloc", gone: true };
  const four = (last: Cell) => ints("T", "room for 4 ints", "0x540", [...THREE, last]);
  const start: Moment = { line: 0, ...scene(L, "L:0", "", null, old, HELLO), note: "The same start: three numbers, and no room behind them." };
  const moved: Moment = { line: 1, ...scene(L, "L:0", "bad", pointer("tmp", "0x7f0", c("0x540", "new"), "T:0", "hot"), gone, HELLO, four(JUNK)), note: "One line does it all: <code>realloc</code> finds a larger block, <b>copies</b> the numbers and <b>frees</b> the old block. The fourth int is still garbage. (If there were enough room behind the block, it would simply get larger, and the address would stay the same.)" };
  if (twice) {
    return {
      label: "my double free",
      code: `int *tmp = realloc(list, 4 * sizeof(int));
tmp[3] = 4;

free(list); // I thought I had to do this
list = tmp;
free(list);`,
      moments: [
        start, moved,
        { line: 2, ...scene(L, "L:0", "bad", T, gone, HELLO, four(c("4", "new"))), note: "<code>list</code> still contains the old address, but the block there has been freed already." },
        { line: 4, ...scene(c("0x500", "bad"), "L:0", "bad", T, gone, HELLO, four(c("4"))), out: "free(): double free detected\nAborted", note: "The same block is freed a <b>second</b> time, and the program is stopped. <code>realloc</code> had already done it! The solution: just leave this line out." },
      ],
    };
  }
  return {
    label: "with realloc",
    code: `int *tmp = realloc(list, 4 * sizeof(int));
if (tmp == NULL)
{
    free(list);
    return 1;
}
list = tmp;
list[3] = 4;`,
    moments: [
      start, moved,
      { line: 2, ...scene(L, "L:0", "bad", T, gone, HELLO, four(JUNK)), note: "Did it work? If there's not enough memory, <code>realloc</code> returns <code>NULL</code>, and the old block is <b>still there</b>. That's why we need <code>tmp</code>: with <code>list = realloc(list, …)</code> we would overwrite the only pointer to it." },
      { line: 7, ...scene(c("0x540", "new"), "T:0", "hot", T, gone, HELLO, four(JUNK)), note: "It worked, so <code>list</code> gets the new address." },
      { line: 8, ...scene(c("0x540"), "T:0", "", T, gone, HELLO, four(c("4", "new"))), note: "And the 4 has a place." },
    ],
  };
}

// ───────────── prepending (the TODO in struct.c) ─────────────

function prependRight(): ListStory {
  const moments: ListMoment[] = [
    { line: 1, ...graph(3, [variable("list", "NULL", 0, "new")]), note: "An empty list is only a <b>pointer</b>, and it points nowhere: <code>NULL</code>." },
  ];
  let out = "";
  for (let i = 0; i < 3; i++) {
    const me = ADDRESS[i];
    const before = i === 0 ? "NULL" : ADDRESS[i - 1];
    const n = String(i + 1);
    const old = Array.from({ length: i }, (_, k) => listNode(ADDRESS[k], String(k + 1), k === 0 ? "NULL" : ADDRESS[k - 1], 2 - k));
    const list = (mark: Mark = "") => variable("list", before, 0, mark);
    const tmp = (mark: Mark = "") => variable("tmp", me, 1, mark);
    const say = (line: number, note: string, nodes: GNode[]) => moments.push({ line, ...graph(3, nodes), note, out });
    const mine = (text: string, next: string, more: Partial<GNode> = {}) => listNode(me, text, next, 2 - i, more);

    say(4, i === 0
      ? `<code>malloc</code> finds 16 free bytes at the address ${me}, and <code>tmp</code> stores this address. There's <b>garbage</b> in the new node.`
      : `Next round, next node. This time it's at ${me}. <code>list</code> hasn't changed yet.`, [...old, mine("?", "?", { mark: "junk", nextMark: "junk" }), list(), tmp("new")]);
    out += `n: ${n}\n`;
    say(5, i === 0 ? "<code>tmp-&gt;number</code> means: follow the arrow, and there, in <code>number</code>, store the 1." : `You type ${n}, and it's stored in the new node.`, [...old, mine(n, "?", { mark: "new", nextMark: "junk" }), list(), tmp()]);
    say(6, i === 0 ? "<code>next</code> shouldn't contain garbage either, so it points nowhere for now." : "No garbage in <code>next</code>.", [...old, mine(n, "NULL", { nextMark: "new" }), list(), tmp()]);
    say(8, i === 0
      ? "Copy the value of <code>list</code> into <code>tmp-&gt;next</code>. The list is empty, so that's <code>NULL</code> again."
      : `<code>list</code> contains ${before}. This value is <b>copied</b> into <code>tmp-&gt;next</code>, so now the new node points to the old first one. Two arrows, one target.`, [...old, mine(n, before, { nextMark: "new" }), list("read"), tmp()]);
    say(9, i === 0
      ? `And the value of <code>tmp</code> goes into <code>list</code>. Now ${me} is the first node of the list.`
      : `And <code>list</code> gets the value of <code>tmp</code>: ${me}. ${i === 1 ? "The new node is the first one now, and nothing else had to move." : "Three steps, no matter how long the list is: <b>O(1)</b>."}`, [...old, mine(n, before), variable("list", me, 0, "new"), tmp("read")]);
  }
  const all = [0, 1, 2].map((k) => listNode(ADDRESS[k], String(k + 1), k === 0 ? "NULL" : ADDRESS[k - 1], 2 - k));
  moments.push({ line: 10, ...graph(3, [...all, variable("list", ADDRESS[2], 0)]), out, note: "<code>tmp</code> only existed inside of the loop, but the nodes stay. Follow the arrows: 3, 2, 1. Prepending <b>reverses</b> the order." });
  return {
    label: "the right order",
    code: `node *list = NULL;
for (int i = 0; i < 3; i++)
{
    node *tmp = malloc(sizeof(node));
    tmp->number = get_int("n: ");
    tmp->next = NULL;

    tmp->next = list;
    list = tmp;
}`,
    moments,
  };
}

function prependWrong(): ListStory {
  const [a, b, me] = ADDRESS;
  const one = (state: GNode["state"] = "") => listNode(a, "1", "NULL", 2, { state });
  const two = (state: GNode["state"] = "") => listNode(b, "2", a, 1, { state });
  return {
    label: "the wrong order",
    code: `node *tmp = malloc(sizeof(node));
tmp->number = 3;
tmp->next = NULL;

list = tmp;
tmp->next = list;`,
    moments: [
      { line: 3, ...graph(3, [one(), two(), listNode(me, "3", "NULL", 0), variable("list", b, 0), variable("tmp", me, 1)]), note: "The list has two nodes already, and the third one is ready. Now we swap the last two lines." },
      { line: 5, ...graph(3, [one("lost"), two("lost"), listNode(me, "3", "NULL", 0), variable("list", me, 0, "new"), variable("tmp", me, 1, "read")]), note: `<code>list</code> had the <b>only</b> address of node ${b}, and we've just overwritten it. The two old nodes still exist, but nobody knows where: a <b>memory leak</b>.` },
      { line: 6, ...graph(3, [one("lost"), two("lost"), listNode(me, "3", me, 0, { nextMark: "bad" }), variable("list", me, 0, "read"), variable("tmp", me, 1)]), note: `<code>list</code> is ${me} by now. So the new node points to <b>itself</b>.` },
      { line: 0, ...graph(3, [one("lost"), two("lost"), listNode(me, "3", me, 0, { nextMark: "bad" }), variable("list", me, 0)]), out: "3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 …", note: "Whoever prints this list never gets to <code>NULL</code>: an endless loop. So <b>first connect the new node, then move <code>list</code></b>." },
    ],
  };
}

// ───────────── walking through a list ─────────────

const row = (marks: Partial<GNode>[] = []) => ADDRESS.map((a, k) => listNode(a, String(k + 1), ADDRESS[k + 1] ?? "NULL", k, marks[k]));

function walkPrint(): ListStory {
  const moments: ListMoment[] = [
    { line: 1, ...graph(3, [...row(), variable("list", ADDRESS[0], 0, "read"), variable("ptr", ADDRESS[0], 1, "new")]), note: "<code>ptr</code> gets a <b>copy</b> of the address in <code>list</code>. Both point to the first node." },
  ];
  let out = "";
  for (let i = 0; i < 3; i++) {
    out += `${i + 1}\n`;
    const next = ADDRESS[i + 1] ?? "NULL";
    const marks = (m: Partial<GNode>) => [0, 1, 2].map((k) => (k === i ? m : {}));
    moments.push({ line: 4, ...graph(3, [...row(marks({ mark: "read" })), variable("list", ADDRESS[0], 0), variable("ptr", ADDRESS[i], 1)]), out, note: i === 0 ? "<code>ptr</code> isn't <code>NULL</code>, so go to the node and print its number." : "Print this one as well." });
    moments.push({ line: 5, ...graph(3, [...row(marks({ nextMark: "read" })), variable("list", ADDRESS[0], 0), variable("ptr", next, 1, "new")]), out, note: i === 0 ? "The important line: read the address in <code>next</code> and store it in <code>ptr</code>. That's one step to the right." : i === 1 ? "And one step further." : "The last node has <code>NULL</code> in <code>next</code>, and now <code>ptr</code> has it too." });
  }
  moments.push({ line: 2, ...graph(3, [...row(), variable("list", ADDRESS[0], 0), variable("ptr", "NULL", 1, "read")]), out, note: "<code>ptr</code> is <code>NULL</code>: we've arrived at the end. And <code>list</code> still points to the first node, so nothing is lost." });
  return {
    label: "print",
    code: `node *ptr = list;
while (ptr != NULL)
{
    printf("%i\\n", ptr->number);
    ptr = ptr->next;
}`,
    moments,
  };
}

function walkLost(): ListStory {
  const moments: ListMoment[] = [
    { line: 0, ...graph(3, [...row(), variable("list", ADDRESS[0], 0)]), note: "Why do we need <code>ptr</code> at all? Let's move <code>list</code> itself." },
  ];
  let out = "";
  for (let i = 0; i < 3; i++) {
    out += `${i + 1}\n`;
    const next = ADDRESS[i + 1] ?? "NULL";
    const state = (upTo: number, m: Partial<GNode>) => [0, 1, 2].map((k): Partial<GNode> => (k < upTo ? { state: "lost" } : k === i ? m : {}));
    moments.push({ line: 3, ...graph(3, [...row(state(i, { mark: "read" })), variable("list", ADDRESS[i], 0)]), out, note: i === 0 ? "Printing works just as well." : "It still prints the right numbers." });
    moments.push({ line: 4, ...graph(3, [...row(state(i + 1, {})), variable("list", next, 0, "new")]), out, note: i === 0 ? "But now nobody has the address of the first node any more." : i === 1 ? "The second one is gone as well." : "Everything was printed, and the whole list is <b>lost</b>. We can't print it again, and we can't free it. So: never walk with <code>list</code>, always with a copy." });
  }
  return {
    label: "losing the list",
    code: `while (list != NULL)
{
    printf("%i\\n", list->number);
    list = list->next;
}`,
    moments,
  };
}

// ───────────── giving all nodes back ─────────────

function freeRight(): ListStory {
  const moments: ListMoment[] = [
    { line: 1, ...graph(3, [...row(), variable("list", ADDRESS[0], 0), variable("ptr", ADDRESS[0], 1, "new")]), note: "Three calls of <code>malloc</code>, so we need three calls of <code>free</code>. <code>ptr</code> starts at the first node." },
  ];
  for (let i = 0; i < 3; i++) {
    const next = ADDRESS[i + 1] ?? "NULL";
    const state = (gone: number, m: Partial<GNode> = {}) => [0, 1, 2].map((k): Partial<GNode> => (k < gone ? { state: "gone" } : k === i ? m : {}));
    const list = variable("list", ADDRESS[0], 0, i > 0 ? "bad" : "");
    moments.push({ line: 4, ...graph(3, [...row(state(i, { nextMark: "read" })), list, variable("ptr", ADDRESS[i], 1), variable("next", next, 2, "new")]), note: i === 0 ? "<b>First</b> remember the address of the next node, as long as we can still read it." : i === 1 ? "Remember the one after it." : "There's no further node, so <code>next</code> is <code>NULL</code>." });
    moments.push({ line: 5, ...graph(3, [...row(state(i + 1)), variable("list", ADDRESS[0], 0, "bad"), variable("ptr", ADDRESS[i], 1, "bad"), variable("next", next, 2)]), note: i === 0 ? "Now the node can go. From here on we mustn't look at <code>ptr-&gt;next</code> any more, but we don't have to." : "Free this one." });
    moments.push({ line: 6, ...graph(3, [...row(state(i + 1)), variable("list", ADDRESS[0], 0, "bad"), variable("ptr", next, 1, "new"), variable("next", next, 2, "read")]), note: i < 2 ? "On to the next node, with the address we've remembered." : "<code>ptr</code> is <code>NULL</code>, so the loop ends. Everything has been given back. (<code>list</code> still has its old address. If the program goes on, set it to <code>NULL</code>.)" });
  }
  return {
    label: "remember next first",
    code: `node *ptr = list;
while (ptr != NULL)
{
    node *next = ptr->next;
    free(ptr);
    ptr = next;
}`,
    moments,
  };
}

function freeWrong(): ListStory {
  const first: Partial<GNode>[] = [{ state: "gone" }];
  return {
    label: "looking at a freed node",
    code: `for (node *ptr = list; ptr != NULL; ptr = ptr->next)
{
    free(ptr);
}`,
    moments: [
      { line: 1, ...graph(3, [...row(), variable("list", ADDRESS[0], 0), variable("ptr", ADDRESS[0], 1, "new")]), note: "It looks so short and elegant …" },
      { line: 3, ...graph(3, [...row(first), variable("list", ADDRESS[0], 0, "bad"), variable("ptr", ADDRESS[0], 1, "bad")]), note: "The first node is given back." },
      { line: 1, ...graph(3, [...row([{ state: "gone", nextMark: "bad" }]), variable("list", ADDRESS[0], 0, "bad"), variable("ptr", "?", 1, "bad")]), out: "ERROR: AddressSanitizer: heap-use-after-free", note: "And now <code>ptr = ptr-&gt;next</code> reads from a node that <b>isn't ours any more</b>. Often the old value is still there and nothing seems to happen, until one day it crashes." },
    ],
  };
}

function freeFirstOnly(): ListStory {
  return {
    label: "only free(list)",
    code: `free(list);`,
    moments: [
      { line: 0, ...graph(3, [...row(), variable("list", ADDRESS[0], 0)]), note: "Isn't one <code>free</code> enough? We only want to get rid of one list." },
      { line: 1, ...graph(3, [...row([{ state: "gone" }, { state: "lost" }, { state: "lost" }]), variable("list", ADDRESS[0], 0, "bad")]), out: "LeakSanitizer: detected memory leaks", note: "<code>free</code> doesn't know what a list is. It gives back the one block at this address, and the other nodes are lost." },
    ],
  };
}

export const GROW = [growByHand(), growWithRealloc(false), growWithRealloc(true)];
export const PREPEND = [prependRight(), prependWrong()];
export const WALK = [walkPrint(), walkLost()];
export const UNLOAD = [freeRight(), freeWrong(), freeFirstOnly()];
