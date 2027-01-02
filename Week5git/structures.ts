/*
 * The data structures of Week 5 for the demos: linked lists, search trees, hash functions and tries.
 * The record… functions do the same as the C code next to them and remember every step.
 */
import type { Step } from "../assets/ts/story.js";
import type { GLink, GNode, Graph, Mark } from "./graph.js";
import { graph, listNode, variable } from "./stories.js";

export type GraphStep = Graph & Step;

/** The number of the line that contains this text, so that the notes always point at the right one. */
export function lineOf(code: string, text: string, nth = 1): number {
  const lines = code.split("\n");
  for (let i = 0; i < lines.length; i++) if (lines[i].includes(text) && --nth === 0) return i + 1;
  throw new Error(`No line with ${text}`);
}

// ───────────────────────────── linked lists ─────────────────────────────

export const INSERT_SORTED = `node *p = malloc(sizeof(node));
p->number = number;
p->next = NULL;

if (list == NULL)
{
    list = p;
}
else if (p->number < list->number)
{
    p->next = list;
    list = p;
}
else
{
    for (node *pt = list; pt != NULL; pt = pt->next)
    {
        if (pt->next == NULL)
        {
            pt->next = p;
            break;
        }
        else if (p->number < pt->next->number)
        {
            p->next = pt->next;
            pt->next = p;
            break;
        }
    }
}`;

export interface ListItem { address: string; n: number }

/** Nodes in a row, connected from left to right. */
const chain = (items: ListItem[], look: (k: number) => Partial<GNode> = () => ({})): GNode[] =>
  items.map((it, k) => listNode(it.address, String(it.n), items[k + 1]?.address ?? "NULL", k, look(k)));

export function recordInsertSorted(items: ListItem[], fresh: ListItem): { steps: GraphStep[]; items: ListItem[] } {
  const cols = Math.max(3, items.length + 1);
  const first = items[0]?.address ?? "NULL";
  const larger = items.findIndex((it) => it.n > fresh.n);
  const place = larger === -1 ? items.length : larger;
  const result = [...items.slice(0, place), fresh, ...items.slice(place)];

  const steps: GraphStep[] = [];
  const line = (text: string, nth = 1) => lineOf(INSERT_SORTED, text, nth);
  const add = (at: number, note: string, nodes: GNode[]) => steps.push({ line: at, note, ...graph(cols, nodes, 3) });
  /** In case 2 the old nodes make room on the left, so that no arrow has to go through them. */
  const shift = place === 0 && items.length ? 1 : 0;
  const old = (look?: (k: number) => Partial<GNode>) => chain(items, look).map((n) => ({ ...n, x: n.x + shift }));
  /** The new node waits in the row below until it's connected, with its pointer p next to it. */
  const waiting = (x: number, next = "NULL", more: Partial<GNode> = {}, mark: Mark = ""): GNode[] => [
    listNode(fresh.address, String(fresh.n), next, x, { y: 2, ...more }),
    { ...variable("p", fresh.address, x < 1 ? x + 1 : x - 1, mark), y: 2 },
  ];
  const begin = shift ? 0 : 0.5;
  const list = (text = first, mark: Mark = "") => variable("list", text, 0, mark);
  const finish = (note: string) => {
    add(0, note, [...chain(result, (k) => (k === place ? { mark: "good" } : {})), list(result[0].address)]);
    return { steps, items: result };
  };

  add(3, `The new node with the ${fresh.n} is ready. Where does it belong?`, [...old(), ...waiting(begin, "NULL", { mark: "new" }, "new"), list()]);
  if (!items.length) {
    add(line("list = p;"), "<b>Case 1: the list is empty.</b> The new node is the whole list.", [...waiting(begin, "NULL", {}, "read"), list(fresh.address, "new")]);
    return finish("Done. Nothing had to be compared.");
  }
  if (place === 0) {
    add(line("p->number < list->number"), `${fresh.n} is smaller than ${items[0].n}, the first number.`, [...old((k) => (k === 0 ? { mark: "read" } : {})), ...waiting(begin, "NULL", { mark: "read" }), list()]);
    add(line("p->next = list;"), "<b>Case 2: at the beginning.</b> Prepend it: first connect the new node …", [...old(), ...waiting(begin, first, { nextMark: "new" }), list(first, "read")]);
    add(line("list = p;", 2), "… then move <code>list</code>.", [...old(), ...waiting(begin, first, {}, "read"), list(fresh.address, "new")]);
    return finish("Done after 1 comparison. In memory no node has moved, only the drawing has been tidied up.");
  }
  for (let i = 0; i < place; i++) {
    const next = items[i + 1];
    const pt = (mark: Mark = "") => variable("pt", items[i].address, 2, mark);
    const between = i + 0.5;
    if (!next) {
      add(line("pt->next == NULL"), `There's nothing after ${items[i].n}.`, [...old((k) => (k === i ? { nextMark: "read" } : {})), ...waiting(between), list(), pt("new")]);
      add(line("pt->next = p;"), "<b>Case 3: at the end.</b> The last node points to the new one.", [...old((k) => (k === i ? { next: fresh.address, nextMark: "new" } : {})), ...waiting(i + 1, "NULL", {}, "read"), list(), pt()]);
      break;
    }
    const here = i + 1 === place;
    add(line("p->number < pt->next->number"), `Look one node <b>ahead</b>: is ${fresh.n} smaller than ${next.n}? ${here ? `Yes! So it belongs between ${items[i].n} and ${next.n}.` : "No, so go on."}`, [...old((k) => (k === i + 1 ? { mark: "read" } : {})), ...waiting(between, "NULL", { mark: "read" }), list(), pt("new")]);
    if (here) {
      add(line("p->next = pt->next;"), "<b>Case 4: in the middle.</b> First the new node gets a copy of the address in <code>pt-&gt;next</code> …", [...old((k) => (k === i ? { nextMark: "read" } : {})), ...waiting(between, next.address, { nextMark: "new" }), list(), pt()]);
      add(line("pt->next = p;", 2), "… then <code>pt-&gt;next</code> may change. The other way round, we'd lose the rest of the list.", [...old((k) => (k === i ? { next: fresh.address, nextMark: "new" } : {})), ...waiting(between, next.address, {}, "read"), list(), pt()]);
    }
  }
  return finish(place === items.length ? "Done, but we had to walk through the <b>whole list</b> to get there." : "Done. Only two pointers have changed, and no number had to be moved.");
}

export const DELETE_NODE = `node *before = NULL;
for (node *ptr = list; ptr != NULL; ptr = ptr->next)
{
    if (ptr->number == number)
    {
        if (before == NULL)
        {
            list = ptr->next;
        }
        else
        {
            before->next = ptr->next;
        }
        free(ptr);
        break;
    }
    before = ptr;
}`;

export function recordDelete(items: ListItem[], n: number): { steps: GraphStep[]; items: ListItem[] } {
  const cols = Math.max(3, items.length);
  const steps: GraphStep[] = [];
  const line = (text: string) => lineOf(DELETE_NODE, text);
  const add = (at: number, note: string, nodes: GNode[]) => steps.push({ line: at, note, ...graph(cols, nodes) });
  const list = (text: string, mark: Mark = "") => variable("list", text, 0, mark);
  const before = (i: number, mark: Mark = "") => variable("before", i < 0 ? "NULL" : items[i].address, 1, mark);
  const ptr = (text: string, mark: Mark = "") => variable("ptr", text, 2, mark);
  const first = items[0]?.address ?? "NULL";
  for (let i = 0; i < items.length; i++) {
    const me = items[i];
    const hit = me.n === n;
    add(line("ptr->number == number"), hit ? `Here's the ${n}.` : `${me.n} isn't ${n}, so go on.`, [...chain(items, (k) => (k === i ? { mark: "read" } : {})), list(first), before(i - 1), ptr(me.address, "new")]);
    if (!hit) {
      add(line("before = ptr;"), "Remember this node before you go to the next one, because there's no way back.", [...chain(items), list(first), before(i, "new"), ptr(me.address, "read")]);
      continue;
    }
    const next = items[i + 1]?.address ?? "NULL";
    const rest = items.filter((_, k) => k !== i);
    if (i === 0) add(line("list = ptr->next;"), "It's the <b>first</b> node. There's no node before it, so <code>list</code> itself has to change.", [...chain(items, (k) => (k === 0 ? { nextMark: "read" } : {})), list(next, "new"), before(-1), ptr(me.address)]);
    else add(line("before->next = ptr->next;"), "The node before it gets the address of the node after it. The chain now leads <b>around</b> our node.", [...chain(items, (k) => (k === i - 1 ? { next, nextMark: "new" } : k === i ? { nextMark: "read" } : {})), list(first), before(i - 1), ptr(me.address)]);
    add(line("free(ptr);"), "Only now give the node back.", [...chain(items, (k) => (k === i - 1 ? { next } : k === i ? { state: "gone" } : {})), list(i === 0 ? next : first), before(i - 1), ptr(me.address, "bad")]);
    add(0, `Done. ${i === 0 ? "That was quick, because it was the first one." : `Finding the node took ${i + 1} steps, removing it only one.`}`, [...chain(rest), list(rest[0]?.address ?? "NULL")]);
    return { steps, items: rest };
  }
  add(line("ptr != NULL"), items.length ? `We're at the end, and there was no ${n}. Nothing changes.` : "The list is empty, so there's nothing to delete.", [...chain(items), list(first), before(items.length - 1), ptr("NULL", "read")]);
  return { steps, items };
}

// ───────────────────────────── binary search trees ─────────────────────────────

export interface Tree { id: string; n: number; left: Tree | null; right: Tree | null }

let made = 0;
export const leaf = (n: number): Tree => ({ id: `t${++made}`, n, left: null, right: null });
export const size = (t: Tree | null): number => (t ? 1 + size(t.left) + size(t.right) : 0);
export const height = (t: Tree | null): number => (t ? 1 + Math.max(height(t.left), height(t.right)) : 0);
export const inOrder = (t: Tree | null): Tree[] => (t ? [...inOrder(t.left), t, ...inOrder(t.right)] : []);
/** All the steps to find every single number once, added up. */
export const depthSum = (t: Tree | null, depth = 1): number => (t ? depth + depthSum(t.left, depth + 1) + depthSum(t.right, depth + 1) : 0);

export function put(t: Tree | null, n: number): Tree {
  if (!t) return leaf(n);
  if (n < t.n) t.left = put(t.left, n);
  else if (n > t.n) t.right = put(t.right, n);
  return t;
}
export const treeOf = (numbers: number[]): Tree | null => numbers.reduce<Tree | null>((t, n) => put(t, n), null);

export interface Look {
  mark?: (t: Tree) => Mark;
  state?: (t: Tree) => GNode["state"];
  link?: (parent: Tree, child: Tree) => GLink["mark"];
}

/** The column of a node is its place in the sorted order, so from left to right the numbers always grow. */
export function drawTree(t: Tree | null, rows: number, look: Look = {}, rowHeight = 54): Graph {
  const order = new Map(inOrder(t).map((x, i) => [x.id, i]));
  const nodes: GNode[] = [];
  const links: GLink[] = [];
  const walk = (x: Tree, y: number) => {
    nodes.push({ id: x.id, x: order.get(x.id)!, y, shape: "round", text: String(x.n), mark: look.mark?.(x), state: look.state?.(x) });
    for (const child of [x.left, x.right]) {
      if (!child) continue;
      const mark = look.link?.(x, child) ?? "";
      links.push({ from: x.id, to: child.id, mark: mark || (look.state?.(child) === "dim" ? "dim" : "") });
      walk(child, y + 1);
    }
  };
  if (t) walk(t, 0);
  return { cols: Math.max(1, order.size), rows: Math.max(rows, height(t)), nodes, links, rowHeight, maxSlot: 52 };
}

export const SEARCH_TREE = `bool search(node *root, int number)
{
    if (root == NULL)
    {
        return false;
    }
    else if (number < root->number)
    {
        return search(root->left, number);
    }
    else if (number > root->number)
    {
        return search(root->right, number);
    }
    else
    {
        return true;
    }
}`;

export const INSERT_TREE = `node *insert(node *root, int number)
{
    if (root == NULL)
    {
        return create(number);
    }
    if (number < root->number)
    {
        root->left = insert(root->left, number);
    }
    else if (number > root->number)
    {
        root->right = insert(root->right, number);
    }
    return root;
}`;

export const DELETE_TREE = `node *delete(node *root, int number)
{
    if (root == NULL)
    {
        return NULL;
    }
    if (number < root->number)
    {
        root->left = delete(root->left, number);
    }
    else if (number > root->number)
    {
        root->right = delete(root->right, number);
    }
    else if (root->left == NULL || root->right == NULL)
    {
        node *other = root->left != NULL ? root->left : root->right;
        free(root);
        return other;
    }
    else
    {
        node *next = root->right;
        while (next->left != NULL)
        {
            next = next->left;
        }
        root->number = next->number;
        root->right = delete(root->right, next->number);
    }
    return root;
}`;

const nodes = (n: number) => `${n} node${n === 1 ? "" : "s"}`;

/** Walks down from the root to the number, and records a step for every node on the way. */
function descend(root: Tree | null, n: number, rows: number, code: string, steps: GraphStep[]) {
  const path: Tree[] = [];
  const out = new Set<string>(); // the subtrees that we don't have to look at
  const look = (now: Tree | null, mark: Mark): Look => ({
    mark: (t) => (t === now ? mark : ""),
    state: (t) => (out.has(t.id) ? "dim" : ""),
    link: (a, b) => (path.includes(a) && path.includes(b) ? "hot" : ""),
  });
  let t = root;
  while (t) {
    path.push(t);
    if (n === t.n) break;
    const left = n < t.n;
    const other = left ? t.right : t.left;
    steps.push({ line: lineOf(code, left ? "number < root->number" : "number > root->number"), ...drawTree(root, rows, look(t, "read")), note: `${n} is ${left ? "smaller" : "larger"} than ${t.n}, so go to the <b>${left ? "left" : "right"}</b>.${other ? ` The other side is out (${nodes(size(other))}).` : ""}` });
    inOrder(other).forEach((x) => out.add(x.id));
    t = left ? t.left : t.right;
  }
  return { found: t, path, look };
}

export function recordTreeSearch(root: Tree | null, n: number, rows: number): GraphStep[] {
  const steps: GraphStep[] = [];
  const { found, path, look } = descend(root, n, rows, SEARCH_TREE, steps);
  const total = size(root);
  steps.push(found
    ? { line: lineOf(SEARCH_TREE, "return true"), ...drawTree(root, rows, look(found, "good")), note: `Found after looking at <b>${path.length} of ${nodes(total)}</b>.` }
    : { line: lineOf(SEARCH_TREE, "return false"), ...drawTree(root, rows, look(null, "")), note: `There's no node here any more: <code>NULL</code>. So ${n} isn't in the tree, and we know that after looking at <b>${path.length} of ${nodes(total)}</b>.` });
  return steps;
}

export function recordTreeInsert(root: Tree | null, n: number, rows: number): { steps: GraphStep[]; root: Tree } {
  const steps: GraphStep[] = [];
  const { found, path, look } = descend(root, n, rows, INSERT_TREE, steps);
  if (found) {
    steps.push({ line: lineOf(INSERT_TREE, "return root"), ...drawTree(root, rows, look(found, "read")), note: `${n} is in the tree already, and we don't store it twice.` });
    return { steps, root: root! };
  }
  const fresh = leaf(n);
  const parent = path[path.length - 1];
  if (!parent) root = fresh;
  else if (n < parent.n) parent.left = fresh;
  else parent.right = fresh;
  steps.push({
    line: lineOf(INSERT_TREE, "return create(number)"),
    ...drawTree(root, rows, { mark: (t) => (t === fresh ? "new" : ""), link: (a, b) => (b === fresh || (path.includes(a) && path.includes(b)) ? "hot" : "") }),
    note: parent ? `Here's a free place. The new node becomes the ${n < parent.n ? "left" : "right"} child of ${parent.n}, and nothing else has to move.` : "The tree was empty, so the new node is the root.",
  });
  return { steps, root: root! };
}

export function recordTreeDelete(root: Tree | null, n: number, rows: number): { steps: GraphStep[]; root: Tree | null } {
  const steps: GraphStep[] = [];
  const line = (text: string, nth = 1) => lineOf(DELETE_TREE, text, nth);
  const { found, path, look } = descend(root, n, rows, DELETE_TREE, steps);
  if (!found) {
    steps.push({ line: line("return NULL"), ...drawTree(root, rows), note: `There's no ${n} in this tree, so nothing changes.` });
    return { steps, root };
  }
  /** puts another subtree in the place of t */
  const replace = (t: Tree, parent: Tree | undefined, other: Tree | null) => {
    if (!parent) root = other;
    else if (parent.left === t) parent.left = other;
    else parent.right = other;
  };
  if (!found.left || !found.right) {
    const other = found.left ?? found.right;
    steps.push({ line: line("root->left == NULL || root->right == NULL"), ...drawTree(root, rows, look(found, "bad")), note: other ? `<b>Case 2: one child.</b> The ${other.n} and everything below it can take its place.` : "<b>Case 1: a leaf.</b> Nobody depends on it." });
    replace(found, path[path.length - 2], other);
    steps.push({ line: line("return other"), ...drawTree(root, rows, { mark: (t) => (t === other ? "good" : "") }), note: other ? `The ${other.n} has moved up, and the node with the ${n} is freed.` : `The node with the ${n} is freed, and the pointer of its parent is <code>NULL</code> now.` });
    return { steps, root };
  }
  steps.push({ line: line("node *next = root->right"), ...drawTree(root, rows, look(found, "bad")), note: "<b>Case 3: two children.</b> Both can't move up. Who could stand here, with everything smaller on the left and everything larger on the right?" });
  const way = [...path, found.right];
  let next = found.right;
  while (next.left) {
    next = next.left;
    way.push(next);
  }
  const hot: Look["link"] = (a, b) => (way.includes(a) && way.includes(b) ? "hot" : "");
  steps.push({ line: line("next = next->left"), ...drawTree(root, rows, { mark: (t) => (t === found ? "bad" : t === next ? "read" : ""), link: hot }), note: `The <b>next larger</b> number: once to the right, then to the left as far as possible. That's ${next.n}.` });
  const old = found.n;
  found.n = next.n;
  steps.push({ line: line("root->number = next->number"), ...drawTree(root, rows, { mark: (t) => (t === found ? "new" : t === next ? "bad" : ""), link: hot }), note: `Copy the ${next.n} to the place of the ${old}. Now it exists twice.` });
  replace(next, way[way.length - 2], next.right);
  steps.push({ line: line("root->right = delete(root->right, next->number)"), ...drawTree(root, rows, { mark: (t) => (t === found ? "good" : "") }), note: `Delete the other one. It has no left child, so that's case ${next.right ? 2 : 1}. The order is still right.` });
  return { steps, root };
}

/** Lifts the right (or left) child of the node up by one level. Returns the new root of the whole tree, or null if there's no such child. */
export function rotate(root: Tree, id: string, left: boolean): Tree | null {
  const find = (t: Tree | null, parent: Tree | null): [Tree, Tree | null] | null => (!t ? null : t.id === id ? [t, parent] : find(t.left, t) ?? find(t.right, t));
  const hit = find(root, null);
  if (!hit) return null;
  const [t, parent] = hit;
  const up = left ? t.right : t.left;
  if (!up) return null;
  if (left) { t.right = up.left; up.left = t; } else { t.left = up.right; up.right = t; }
  if (!parent) return up;
  if (parent.left === t) parent.left = up;
  else parent.right = up;
  return root;
}

// ───────────────────────────── hash functions ─────────────────────────────

/** One letter at a time: its character code, and the hash after it. */
export interface HashRow { ch: string; code: number; text: string; hash: number }
export interface HashFunction { name: string; code: string; about: string; run(key: string): { hash: number; rows: HashRow[] } }

const u32 = (n: number) => n >>> 0;
const num = (n: number) => n.toLocaleString("en-US");
const letterNumber = (ch: string) => ch.toUpperCase().charCodeAt(0) - 65;

export const HASHES: Record<string, HashFunction> = {
  first: {
    name: "first letter",
    code: "toupper(key[0]) - 'A'",
    about: "All names with the same first letter share one bucket, and with letters there are only 26 different results.",
    run: (key) => {
      const hash = u32(letterNumber(key[0]));
      return { hash, rows: [{ ch: key[0], code: key.toUpperCase().charCodeAt(0), text: `${key.toUpperCase().charCodeAt(0)} − 65`, hash }] };
    },
  },
  length: {
    name: "length",
    code: "strlen(key)",
    about: "Most names have between 4 and 8 letters, so most of the buckets will always be empty.",
    run: (key) => ({ hash: key.length, rows: [{ ch: key, code: key.length, text: `${key.length} letters`, hash: key.length }] }),
  },
  sum: {
    name: "sum of letters",
    code: "hash += key[i];",
    about: "Uses every letter, but not their order. \"listen\" and \"silent\" will always collide.",
    run: (key) => {
      let hash = 0;
      return { rows: [...key].map((ch) => { const code = ch.charCodeAt(0); const text = `${num(hash)} + ${code}`; hash = u32(hash + code); return { ch, code, text, hash }; }), hash };
    },
  },
  three: {
    name: "three letters",
    code: "hash = hash * 26 + toupper(key[i]) - 'A';",
    about: "26 × 26 × 26 = 17,576 possibilities. But \"Mario\" and \"Maria\" are the same to it.",
    run: (key) => {
      let hash = 0;
      return { rows: [...key.slice(0, 3)].map((ch) => { const code = letterNumber(ch); const text = `${num(hash)} × 26 ${code < 0 ? "−" : "+"} ${Math.abs(code)}`; hash = u32(hash * 26 + code); return { ch, code, text, hash }; }), hash };
    },
  },
  times31: {
    name: "times 31",
    code: "hash = hash * 31 + key[i];",
    about: "Every letter counts, and so does its position. Java's strings use this one.",
    run: (key) => {
      let hash = 0;
      return { rows: [...key].map((ch) => { const code = ch.charCodeAt(0); const text = `${num(hash)} × 31 + ${code}`; hash = u32(Math.imul(hash, 31) + code); return { ch, code, text, hash }; }), hash };
    },
  },
  fnv: {
    name: "FNV-1a",
    code: "hash ^= key[i]; hash *= 16777619;",
    about: "Change one letter, and nearly all the bits change. The result looks random, but it's the same each time.",
    run: (key) => {
      let hash = 2166136261;
      return { rows: [...key].map((ch) => { const code = ch.charCodeAt(0); const text = `(${num(hash)} ^ ${code}) × 16777619`; hash = u32(Math.imul(hash ^ code, 16777619)); return { ch, code, text, hash }; }), hash };
    },
  },
};

export const NAMES = ["Mario", "Luigi", "Peach", "Daisy", "Yoshi", "Toad", "Toadette", "Bowser", "Wario", "Waluigi", "Rosalina", "Birdo", "Koopa", "Goomba", "Boo", "Lakitu", "Kamek", "Pauline", "Nabbit", "Luma", "Spike", "Wiggler", "Petey", "Donkey"];
export const WORDS = "the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new".split(" ");

// ───────────────────────────── tries ─────────────────────────────

export interface TrieNode { id: string; letter: string; word: boolean; kids: Map<string, TrieNode> }

export const trieNode = (id: string, letter = ""): TrieNode => ({ id, letter, word: false, kids: new Map() });
export function trieInsert(root: TrieNode, word: string): void {
  let t = root;
  for (const ch of word) {
    if (!t.kids.has(ch)) t.kids.set(ch, trieNode(`${t.id}${ch}`, ch));
    t = t.kids.get(ch)!;
  }
  t.word = true;
}
export const trieSize = (t: TrieNode): number => [...t.kids.values()].reduce((sum, k) => sum + trieSize(k), 1);
const sorted = (t: TrieNode) => [...t.kids.values()].sort((a, b) => a.letter.localeCompare(b.letter));
/** All words below this node, in alphabetical order. */
export const trieWords = (t: TrieNode, before: string): string[] => [...(t.word ? [before] : []), ...sorted(t).flatMap((k) => trieWords(k, before + k.letter))];

/** path: the ids of the nodes on the way. end: the last of them. */
export function drawTrie(root: TrieNode, path: string[], end: "" | "word" | "path"): Graph {
  const nodes: GNode[] = [];
  const links: GLink[] = [];
  const on = new Set(path);
  const last = path[path.length - 1];
  let leaves = 0;
  let deepest = 0;
  const below = (id: string) => end !== "" && id.startsWith(last);
  const searching = path.length > 1 && end !== "";
  const walk = (t: TrieNode, y: number): number => {
    deepest = Math.max(deepest, y);
    const at = sorted(t).map((k) => {
      const x = walk(k, y + 1);
      links.push({ from: t.id, to: k.id, mark: on.has(k.id) ? "hot" : below(k.id) ? "good" : searching ? "dim" : "" });
      return x;
    });
    const x = at.length ? (at[0] + at[at.length - 1]) / 2 : leaves++;
    nodes.push({ id: t.id, x, y, shape: "round", text: t.letter || "·", ring: t.word, mark: path.length > 1 && t.id === last ? (end === "word" ? "good" : "read") : on.has(t.id) && t !== root ? "read" : "", state: searching && !on.has(t.id) && !below(t.id) ? "dim" : "" });
    return x;
  };
  walk(root, 0);
  return { cols: Math.max(leaves, 1), rows: deepest + 1, nodes, links, rowHeight: 46, maxSlot: 78 };
}
