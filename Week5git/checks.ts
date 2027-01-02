/*
 * Tests for the Week 5 exercises (Data Structures). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Case, type Checks } from "../assets/ts/check.js";

/** What you type for a list of numbers: the 0 at the end stops. */
const typed = (numbers: number[]): string => [...numbers, 0].join("\n");

/** For `call`: free, even if the program doesn't include stdlib.h. */
const FREE = "extern void free(void *);";

/** For `call`: follows the arrows from `list` and prints which of the nodes a, b and c it meets. */
const follow = (list: string): string =>
  `node *p = ${list}; for (int i = 0; i < 4 && p; i++, p = p->next) say("%s -> ", p == &a ? "a" : p == &b ? "b" : p == &c ? "c" : "a new node"); say("%s", p ? "..." : "NULL");`;

/** E2: one text. */
const brackets = (name: string, stdin: string, balanced: boolean, show?: string): Case => ({ name, stdin, show, expect: balanced ? "Balanced" : "Not balanced" });

/** E3: people come in, and "next" calls one of them. There are five chairs. */
function room(name: string, ...lines: string[]): Case {
  const waiting: string[] = [];
  const expect: string[] = [];
  for (const line of lines) {
    if (line === "next") expect.push(waiting.length ? `${waiting.shift()}, please!` : "Nobody is waiting");
    else if (waiting.length < 5) waiting.push(line);
    else expect.push(`No chair for ${line}`);
  }
  return { name, stdin: [...lines, ""].join("\n"), expect: expect.join("\n") };
}

/** E5: a list and the number to count. */
const count = (name: string, numbers: number[], n: number): Case => ({
  name,
  stdin: `${typed(numbers)}\n${n}`,
  expect: `sum: ${numbers.reduce((a, b) => a + b, 0)}\n${n} is there ${numbers.filter((x) => x === n).length} times`,
});

/** E6: comes out as it was typed. */
const append = (name: string, numbers: number[]): Case => ({ name, stdin: typed(numbers), expect: numbers.join(" ") });

/** E7: main prepends the numbers, so the last one is the first node. */
const remove = (name: string, numbers: number[], n: number): Case => ({
  name,
  stdin: `${typed(numbers)}\n${n}`,
  expect: [...numbers].reverse().filter((x) => x !== n).join(" "),
});

/** E8: the list before and after. */
const reverse = (name: string, numbers: number[]): Case => ({
  name,
  stdin: typed(numbers),
  expect: `prepended: ${[...numbers].reverse().join(" ")}\nreversed:  ${numbers.join(" ")}`,
});

/** E9: how many nodes there are, and where the last one points to. */
const circle = (name: string, nodes: number, back: number): Case => ({ name, stdin: `${nodes}\n${back}`, expect: back ? "It goes in circles" : "It has an end" });

/** A tree, one array per level, from left to right. null: there's no node. */
type Levels = (number | null)[][];
const showTree = (levels: Levels): string => levels.map((l) => l.map((n) => n ?? "·").join(" ")).join(" | ");

/** For `call`: the same tree in C. Its root is &t[0], and the children of t[i] are t[2i + 1] and t[2i + 2]. */
function tree(levels: Levels): string {
  const nodes = levels.flat();
  const at = (i: number) => ((nodes[i] ?? null) === null ? "0" : `&t[${i}]`);
  return `node t[${nodes.length}] = {${nodes.map((n, i) => `{.number = ${n ?? 0}, .left = ${at(2 * i + 1)}, .right = ${at(2 * i + 2)}}`).join(", ")}};`;
}

/** E10 */
const leaves = (name: string, levels: Levels, expect: number): Case => ({ name, show: showTree(levels), call: `${tree(levels)} say("%i", leaves(&t[0]));`, expect: String(expect) });

/** E11 */
const searchTree = (name: string, levels: Levels, yes: boolean): Case => ({
  name,
  show: showTree(levels),
  call: `${tree(levels)} say("%s", is_search_tree(&t[0]) ? "true" : "false");`,
  expect: String(yes),
});

/** E12: builds the same search tree and reads it level by level. */
function levels(name: string, numbers: number[], show?: string): Case {
  const rows: number[][] = [];
  const place = (sorted: number[], depth: number): void => {
    if (!sorted.length) return;
    const root = sorted[0]; // the first one that was inserted
    (rows[depth] ??= []).push(root);
    place(sorted.filter((n) => n < root), depth + 1);
    place(sorted.filter((n) => n > root), depth + 1);
  };
  place(numbers, 0);
  return { name, show, stdin: typed(numbers), expect: rows.map((r) => r.join(" ")).join("\n") };
}

/** E14: how many times each number has been there so far. */
function often(name: string, numbers: number[]): Case {
  const expect = numbers.map((n, i) => numbers.slice(0, i + 1).filter((x) => x === n).length);
  return { name, stdin: typed(numbers), expect: expect.map((k) => `${k} ${k === 1 ? "time" : "times"}`).join("\n") };
}

/** E15: fills the trie and completes a beginning. */
const complete = (name: string, words: string[], beginning: string): Case => ({
  name,
  stdin: [...words, "", beginning].join("\n"),
  expect: [...new Set(words)].filter((w) => w.startsWith(beginning)).sort().join("\n"),
});

export const checks: Checks = {
  // Stack of plates
  e1: {
    cases: [
      { stdin: "10\n20\n30\n40", expect: "No room for 40\n30 20 10" },
      { name: "two equal plates", stdin: "7\n7\n9\n1", expect: "No room for 1\n9 7 7" },
      { name: "an empty stack", show: "pop()", call: 'stack s = {.plates = {5, 6, 7}, .size = 0}; say("%i", pop(&s));', expect: "-1" },
      {
        name: "what push returns",
        show: "push(1) push(2) push(3) push(4)",
        call: 'stack s = {.size = 0}; for (int i = 1; i <= 4; i++) say("%s ", push(&s, i) ? "true" : "false");',
        expect: "true true true false",
      },
      {
        name: "a full stack doesn't change",
        show: "push(1) push(2) push(3) push(4) push(5), then pop()",
        call: 'stack s = {.size = 0}; for (int i = 1; i <= 5; i++) push(&s, i); for (int i = 0; i < 4; i++) say("%i ", pop(&s));',
        expect: "3 2 1 -1",
      },
      {
        name: "up and down",
        show: "push(1) push(2) pop() push(3) pop() pop() push(4) pop()",
        call: 'stack s = {.size = 0}; push(&s, 1); push(&s, 2); say("%i ", pop(&s)); push(&s, 3); say("%i ", pop(&s)); say("%i ", pop(&s)); push(&s, 4); say("%i", pop(&s));',
        expect: "2 3 1 4",
      },
    ],
    functions: ["bool push(stack *s, int plate)", "int pop(stack *s)"],
    tools: "address",
  },
  // Balanced brackets
  e2: {
    cases: [
      brackets("", "{[a + b] * (c - d)}", true),
      brackets("one is never closed", "((1 + 2) * 3", false),
      brackets("one was never opened", "1 + 2) * 3", false),
      brackets("the wrong partner", "(a]", false),
      brackets("crossed", "([)]", false),
      brackets("as many as needed, but the wrong way round", ")(", false),
      brackets("next to each other and inside each other", "[]{}(){[()()]}", true),
      brackets("no brackets at all", "hello", true),
      brackets("nothing typed", "", true),
      brackets("300 brackets inside each other", `${"(".repeat(300)}${")".repeat(300)}`, true, "((( … )))"),
    ],
    tools: "address",
  },
  // Waiting room
  e3: {
    cases: [
      room("", "Ann", "Ben", "next", "Cleo", "next", "next", "next"),
      room("nobody has come yet", "next", "Ann", "next"),
      room("a sixth person", "Ann", "Ben", "Cleo", "Dan", "Eva", "Finn", "next"),
      room("around the corner", "Ann", "Ben", "Cleo", "Dan", "Eva", "next", "next", "next", "Finn", "Gus", "Hana", "next", "next", "next", "next", "next", "next"),
      room("full again after a while", "Ann", "Ben", "Cleo", "next", "next", "Dan", "Eva", "Finn", "Gus", "Hana", "next"),
      room("three times around", ...Array.from({ length: 16 }, (_, i) => [`P${i + 1}`, "next"]).flat()),
      {
        name: "nobody has to change chairs",
        show: "Ann, Ben and Cleo come in, then next: who's on chairs 1 and 2?",
        call: 'queue q = {.front = 0, .size = 0}; enqueue(&q, "Ann"); enqueue(&q, "Ben"); enqueue(&q, "Cleo"); dequeue(&q); say("%s %s", q.people[1], q.people[2]);',
        expect: "Ben Cleo",
      },
    ],
    functions: ["bool enqueue(queue *q, const char *person)", "const char *dequeue(queue *q)"],
    tools: "address",
  },
  // Wire it up
  e4: {
    cases: [
      { show: "the output of main", expect: "1 2 3\n3 1 2" },
      {
        name: "the arrows pointed somewhere else before",
        show: "connect(&a, &b, &c)",
        call: `node a = {7, 0}, b = {8, 0}, c = {9, 0}; a.next = &c; b.next = &b; c.next = &a; ${follow("connect(&a, &b, &c)")}`,
        expect: "a -> b -> c -> NULL",
      },
      {
        name: "the numbers stay as they are",
        show: "connect(&a, &b, &c)",
        call: 'node a = {7, 0}, b = {8, 0}, c = {9, 0}; connect(&a, &b, &c); say("%i %i %i", a.number, b.number, c.number);',
        expect: "7 8 9",
      },
    ],
    functions: ["node *connect(node *a, node *b, node *c)"],
    rules: [{ name: "no new nodes", never: /\b(malloc|calloc)\b/ }],
    tools: "address",
  },
  // Count and add up
  e5: {
    cases: [
      count("", [7, 3, 7], 7),
      count("an empty list", [], 5),
      count("only one node", [5], 5),
      count("a number that isn't there", [1, 2, 3], 4),
      count("negative numbers", [-4, 10, -4, -4], -4),
      count("all of them", [2, 2, 2, 2, 2, 2], 2),
    ],
    tools: "address",
  },
  // Join the end
  e6: {
    cases: [
      append("", [4, 8, 15]),
      append("only one number", [7]),
      append("no numbers", []),
      append("equal numbers", [5, 5, 1, 5]),
      append("more numbers", Array.from({ length: 20 }, (_, i) => i + 1)),
      {
        name: "the first node stays the first one",
        show: "append(&a, 2), append(&a, 3)",
        call: `${FREE} node a = {1, 0}; node *x = append(&a, 2); node *y = append(&a, 3); say("%s", x == &a && y == &a ? "both return &a" : "one of them doesn't return &a"); for (node *p = a.next, *next; p; p = next) { next = p->next; free(p); }`,
        expect: "both return &a",
      },
    ],
    functions: ["node *append(node *list, int number)"],
    tools: "memory",
  },
  // Remove them all
  e7: {
    cases: [
      remove("", [3, 1, 3, 3, 2], 3),
      remove("the first node", [1, 2, 3], 3),
      remove("the last node", [1, 2, 3], 1),
      remove("between two others", [1, 2, 3], 2),
      remove("several at the beginning", [1, 5, 5, 5], 5),
      remove("several at the end", [5, 5, 5, 1], 5),
      remove("nothing is left", [4, 4, 4], 4),
      remove("a number that isn't there", [1, 2, 3], 9),
      remove("an empty list", [], 5),
    ],
    tools: "memory",
  },
  // Turn it around
  e8: {
    cases: [
      reverse("", [1, 2, 3]),
      reverse("two nodes", [1, 2]),
      reverse("only one node", [5]),
      reverse("an empty list", []),
      reverse("more nodes", Array.from({ length: 20 }, (_, i) => i + 1)),
      {
        name: "the same nodes, only the arrows change",
        show: "reverse(&a), when a -> b -> c -> NULL",
        call: `node a = {1, 0}, b = {2, 0}, c = {3, 0}; a.next = &b; b.next = &c; ${follow("reverse(&a)")}`,
        expect: "c -> b -> a -> NULL",
      },
    ],
    functions: ["node *reverse(node *list)"],
    tools: "memory",
  },
  // Does it ever end?
  e9: {
    cases: [
      circle("", 6, 3),
      circle("no circle, even number of nodes", 6, 0),
      circle("no circle, odd number of nodes", 7, 0),
      circle("back to the first one", 5, 1),
      circle("the last one points to itself", 5, 5),
      circle("only one node", 1, 0),
      circle("one node that points to itself", 1, 1),
      { name: "an empty list", show: "has_circle(NULL)", call: 'say("%s", has_circle(0) ? "true" : "false");', expect: "false" },
      {
        name: "equal numbers, scattered in memory",
        show: "5 -> 5 -> 5 -> 5 -> NULL",
        call: 'node n[4] = {{5, 0}, {5, 0}, {5, 0}, {5, 0}}; n[2].next = &n[0]; n[0].next = &n[3]; n[3].next = &n[1]; say("%s", has_circle(&n[2]) ? "true" : "false");',
        expect: "false",
      },
      {
        name: "the list doesn't change",
        show: "a -> b -> c -> b -> …, two calls",
        call: 'node a = {1, 0}, b = {2, 0}, c = {3, 0}; a.next = &b; b.next = &c; c.next = &b; int x = has_circle(&a), y = has_circle(&a); say("%s", !x || !y ? "no circle found" : a.next == &b && b.next == &c && c.next == &b && a.number == 1 && b.number == 2 && c.number == 3 ? "the same as before" : "it has changed");',
        expect: "the same as before",
      },
    ],
    functions: ["bool has_circle(node *list)"],
    tools: "address",
  },
  // Count the leaves
  e10: {
    cases: [
      { show: "the output of main", expect: "leaves: 3" },
      { name: "an empty tree", show: "leaves(NULL)", call: 'say("%i", leaves(0));', expect: "0" },
      leaves("only a root", [[5]], 1),
      leaves("all three levels are full", [[4], [2, 6], [1, 3, 5, 7]], 4),
      leaves("only left children", [[3], [2, null], [1, null]], 1),
      leaves("only right children", [[1], [null, 2], [null, null, null, 3]], 1),
      leaves("a node with one child isn't a leaf", [[5], [3, 8], [1, null, null, 9], [null, 2, null, null, null, null, 7, 10]], 3),
    ],
    functions: ["int leaves(node *root)"],
    tools: "address",
  },
  // Is it a search tree?
  e11: {
    cases: [
      { show: "the output of main", expect: "first tree: yes\nsecond tree: no" },
      { name: "an empty tree", show: "is_search_tree(NULL)", call: 'say("%s", is_search_tree(0) ? "true" : "false");', expect: "true" },
      searchTree("only a root", [[5]], true),
      searchTree("three full levels", [[4], [2, 6], [1, 3, 5, 7]], true),
      searchTree("negative numbers and gaps", [[0], [-5, 8], [null, -2, 3, null]], true),
      searchTree("the two children are swapped", [[4], [6, 2]], false),
      searchTree("3 is right of the 4", [[4], [2, 6], [null, null, 3, 7]], false),
      searchTree("9 is left of the 8", [[8], [4, 12], [2, 6, 10, 14], [1, 3, 5, 9]], false),
      searchTree("an equal number on the left", [[4], [4, 6]], false),
      searchTree("an equal number on the right", [[4], [2, 4]], false),
    ],
    functions: ["bool is_search_tree(node *root)"],
    tools: "address",
  },
  // Level by level
  e12: {
    cases: [
      levels("", [4, 2, 6, 1, 3, 7]),
      levels("only a root", [5]),
      levels("an empty tree", []),
      levels("one node per level", [1, 2, 3, 4]),
      levels("with gaps", [10, 5, 20, 7, 15, 6, 16]),
      levels("the widest level isn't the last one", [8, 4, 12, 2, 6, 10, 14, 1]),
      levels("100 numbers", Array.from({ length: 100 }, (_, i) => ((i * 37) % 101) + 1), "1 ↵ 38 ↵ 75 ↵ … 100 numbers"),
    ],
    tools: "memory",
  },
  // 52 cards, 52 buckets
  e13: {
    cases: [
      { show: "the output of main", expect: "Cards in the wrong place: 0\nCollisions: 0" },
      {
        name: "all 52 cards",
        show: "how many of the buckets 0 to 51 are used?",
        call: 'int used[52] = {0}, n = 0; for (int i = 0; i < 52; i++) { card c = {.value = i % 13 + 1, .suit = "CDHS"[i / 13]}; int b = hash(c); if (b >= 0 && b < 52 && !used[b]++) n++; } say("%i", n);',
        expect: "52",
      },
      {
        name: "the same card always gets the same bucket",
        show: "the ace of spades, three times",
        call: 'card c = {.value = 1, .suit = \'S\'}; int x = hash(c), y = hash(c), z = hash(c); say("%s", x == y && y == z ? "always the same" : "different ones");',
        expect: "always the same",
      },
    ],
    functions: ["int hash(card c)"],
    tools: "address",
  },
  // How often?
  e14: {
    cases: [
      often("", [7, -3, 7, 2000000000, 7]),
      often("different numbers, the same bucket", [5, 1005, 2005, 1005, 5, 5]),
      often("a number and its negative twin", [5, -5, 5, -5, -5]),
      often("no numbers", []),
      {
        name: "the smallest int of all",
        show: "add(table, -2147483648)",
        call: 'static node *all[20000]; node **table = &all[10000]; int times = add(table, -2147483647 - 1), before = 0; for (int i = 0; i < 10000; i++) if (all[i]) before = 10000 - i; if (before) say("It\'s in table[-%i]", before); else say("%i", times); free_table(table);',
        expect: "1",
      },
      {
        name: "60,000 different numbers, twice",
        show: "add(table, 1) … add(table, 60000)",
        call: 'static node *table[20000]; int once = 0, twice = 0; for (int i = 1; i <= 60000; i++) once += add(table, i) == 1; for (int i = 1; i <= 60000; i++) twice += add(table, i) == 2; free_table(table); say("%i %i", once, twice);',
        expect: "60000 60000",
        slow: "This took longer than 1 second. Does your hash function use all the buckets?",
      },
    ],
    functions: ["int add(node *table[], int number)", "void free_table(node *table[])"],
    tools: "memory",
  },
  // Autocomplete
  e15: {
    cases: [
      complete("", ["toad", "tom", "mario", "toadette"], "to"),
      complete("the beginning is a word itself", ["car", "cart", "cat", "dog"], "car"),
      complete("the same word twice", ["tom", "tom"], "t"),
      complete("a short word after a long one", ["abcdef", "abz", "abd"], "ab"),
      complete("no word begins like this", ["mario", "luigi"], "x"),
      complete("longer than all the words", ["toad"], "toads"),
      complete("no beginning: all the words", ["zelda", "banana", "apple", "a"], ""),
      complete("no words", [], "a"),
      complete("the longest word, 45 letters", ["pneumonoultramicroscopicsilicovolcanoconiosis", "pneu"], "pn"),
    ],
    tools: "memory",
  },
};
