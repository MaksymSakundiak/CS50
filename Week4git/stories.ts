/* The step-by-step stories of Week 4: each moment is one line of code and what memory looks like after it. */
import type { Block, Cell, CellState, Moment, Scene, Story, Zone } from "../assets/ts/memory.js";

const JUNK: Cell = { v: "?", state: "junk" };
const c = (v: string, state: CellState = ""): Cell => ({ v, state });
const chars = (text: string, state: CellState = "", from = 0): Cell[] => [...text].map((ch, i) => (ch === "\0" ? c("\\0", i >= from && state ? state : "nul") : c(ch, i >= from ? state : "")));
/** One variable in a stack frame. */
const v = (name: string, addr: string, cell: Cell, to?: string, arrow: Block["arrow"] = "", id = name): Block => ({ id, name, addr, cells: [cell], to, arrow });
const NUL = "\0";

// ───────────── int *p = &n ─────────────

function pointerStory(): Story {
  const main = (n: Cell, p: Cell, to?: string, arrow: Block["arrow"] = ""): Scene => ({ stack: [{ title: "main", blocks: [v("n", "0x7fc", n), v("p", "0x7f0", p, to, arrow)] }] });
  const P = c("0x7fc");
  return {
    label: "pointers",
    code: `int main(void)
{
    int n = 50;
    int *p = &n;
    printf("%p\\n", p);
    printf("%i\\n", *p);
    *p = 51;
    printf("%i\\n", n);
}`,
    moments: [
      { line: 1, ...main(JUNK, JUNK, "?"), note: "<code>main</code> has room for two variables: <code>n</code> (4 bytes) and <code>p</code> (8 bytes). Nothing has been stored in them yet, so they hold <b>garbage</b>." },
      { line: 3, ...main(c("50", "new"), JUNK, "?"), note: "<code>n</code> gets the value 50. It lives at the address <code>0x7fc</code>." },
      { line: 4, ...main(c("50"), c("0x7fc", "new"), "n:0", "hot"), note: "<code>&amp;n</code> is \"the address of n\". That address becomes the <b>value</b> of <code>p</code>. We say: p <b>points to</b> n." },
      { line: 5, ...main(c("50"), c("0x7fc", "read"), "n:0"), out: "0x7fc\n", note: "<code>%p</code> prints the value of <code>p</code> itself: an address." },
      { line: 6, ...main(c("50", "read"), P, "n:0", "hot"), out: "0x7fc\n50\n", note: "<code>*p</code> means \"<b>go to</b> the address in p\". There's a 50 there." },
      { line: 7, ...main(c("51", "new"), P, "n:0", "hot"), out: "0x7fc\n50\n", note: "<code>*p</code> works on the left of <code>=</code> too: go there and <b>store</b> 51. <code>p</code> itself doesn't change." },
      { line: 8, ...main(c("51", "read"), P, "n:0"), out: "0x7fc\n50\n51\n", note: "<code>n</code> has changed, although no line says <code>n = 51</code>." },
    ],
  };
}

// ───────────── copying a string, wrong and right ─────────────

const heap = (...blocks: Block[]): Zone[] => [{ title: "heap", blocks }];

function sameAddress(): Story {
  const s = (cells: Cell[]): Block => ({ id: "S", name: "from get_string", addr: "0x500", cells });
  const main = (t: Cell, cells: Cell[], to?: string, arrow: Block["arrow"] = ""): Scene => ({ stack: [{ title: "main", blocks: [v("s", "0x7f8", c("0x500"), "S:0"), v("t", "0x7f0", t, to, arrow)] }], heap: heap(s(cells)) });
  const max = chars("max" + NUL);
  const Max = [c("M"), ...max.slice(1)];
  const T = c("0x500");
  return {
    label: "t = s",
    code: `char *s = get_string("s: ");
char *t = s;
t[0] = toupper(t[0]);
printf("%s\\n", s);
printf("%s\\n", t);`,
    moments: [
      { line: 1, ...main(JUNK, max, "?"), out: "s: max\n", note: "You type <b>max</b>. <code>get_string</code> stores 4 bytes somewhere and returns the address of the first one. That's all <code>s</code> contains." },
      { line: 2, ...main(c("0x500", "new"), max, "S:0", "hot"), out: "s: max\n", note: "This copies the <b>address</b>, not the letters. Now there are two pointers, but still only <b>one</b> string." },
      { line: 3, ...main(T, [c("M", "new"), ...max.slice(1)], "S:0", "hot"), out: "s: max\n", note: "<code>t[0]</code> goes to 0x500 and capitalizes the letter there." },
      { line: 4, ...main(T, Max.map((x) => ({ ...x, state: x.state || ("read" as CellState) })), "S:0"), out: "s: max\nMax\n", note: "<code>s</code> looks at the same 4 bytes, so it's capitalized as well. That's not what we wanted!" },
      { line: 5, ...main(T, Max, "S:0"), out: "s: max\nMax\nMax\n", note: "Two names for one string. For a real copy, <code>t</code> needs memory of its own." },
    ],
  };
}

function realCopy(): Story {
  const S: Block = { id: "S", name: "from get_string", addr: "0x500", cells: chars("max" + NUL) };
  const text = "max" + NUL;
  const t = (cells: Cell[], gone = false): Block => ({ id: "T", name: gone ? "freed" : "from malloc(4)", addr: "0x520", cells, gone });
  const main = (T: Cell, to: string, blocks: Block[], arrow: Block["arrow"] = "", i?: Cell): Scene => ({
    stack: [{ title: "main", blocks: [v("s", "0x7f8", c("0x500"), "S:0"), v("t", "0x7f0", T, to, arrow), ...(i ? [v("i", "0x7ec", i)] : [])] }],
    heap: heap(...blocks),
  });
  const T = c("0x520");
  const partial = (n: number) => [...text].map((ch, k): Cell => (k > n ? JUNK : { v: ch === NUL ? "\\0" : ch, state: k === n ? "new" : "" }));
  const read = (n: number): Block => ({ ...S, cells: S.cells.map((x, k) => (k === n ? { ...x, state: "read" } : x)) });
  const Max = [c("M"), ...chars("ax" + NUL)];
  const typed = "s: max\n";
  return {
    label: "malloc and copy",
    code: `char *s = get_string("s: ");
char *t = malloc(strlen(s) + 1);
for (int i = 0, n = strlen(s); i <= n; i++)
{
    t[i] = s[i];
}
t[0] = toupper(t[0]);
printf("%s\\n", s);
printf("%s\\n", t);
free(t);`,
    moments: [
      { line: 1, ...main(JUNK, "?", [S]), out: typed, note: "The same start: <code>s</code> points to 4 bytes, 3 letters and the <code>\\0</code>." },
      { line: 2, ...main(c("0x520", "new"), "T:0", [S, t([JUNK, JUNK, JUNK, JUNK])], "hot"), out: typed, note: "<code>malloc</code> reserves 3 + 1 = 4 <b>new</b> bytes and returns the address of the first one. What's inside? Garbage." },
      ...[0, 1, 2, 3].map((k): Moment => ({ line: 5, ...main(T, "T:0", [read(k), t(partial(k))], "", c(String(k))), out: typed, note: k < 3 ? `<code>i</code> is ${k}: copy <code>s[${k}]</code>, the letter ${text[k]}, to <code>t[${k}]</code>.` : "<code>i</code> is 3, and <code>&lt;=</code> lets it happen: the <code>\\0</code> is copied too. Without it, <code>t</code> wouldn't be a string." })),
      { line: 7, ...main(T, "T:0", [S, t([c("M", "new"), ...chars("ax" + NUL)])], "hot"), out: typed, note: "Only the copy is changed." },
      { line: 8, ...main(T, "T:0", [{ ...S, cells: S.cells.map((x) => ({ ...x, state: x.state || "read" })) }, t(Max)]), out: typed + "max\n", note: "The original is untouched." },
      { line: 9, ...main(T, "T:0", [S, t(Max.map((x) => ({ ...x, state: x.state || "read" })))]), out: typed + "max\nMax\n", note: "Two pointers, two strings. This is a real copy." },
      { line: 10, ...main(T, "T:0", [S, t(Max, true)], "bad"), out: typed + "max\nMax\n", note: "<code>free(t)</code> gives the 4 bytes back. <code>t</code> <b>still contains the old address</b>, but you must not go there any more." },
    ],
  };
}

// ───────────── x and y (gar2.c, "Pointer Fun with Binky") ─────────────

function binky(crash: boolean): Story {
  const block = (cell: Cell, gone = false): Block => ({ id: "B", name: gone ? "freed" : "from malloc(4)", addr: "0x500", cells: [cell], gone });
  const main = (x: Cell, y: Cell, xTo: string, yTo: string, blocks: Block[] = [], hot = ""): Scene => ({
    stack: [{ title: "main", blocks: [v("x", "0x7f8", x, xTo, hot === "x" ? "hot" : hot === "bad" ? "bad" : ""), v("y", "0x7f0", y, yTo, hot === "y" ? "hot" : hot === "bad" ? "bad" : "")] }],
    heap: heap(...blocks),
  });
  const A = c("0x500");
  const start: Moment[] = [
    { line: 1, ...main(JUNK, JUNK, "?", "?"), note: "A pointer exists, but it has no <b>pointee</b>, nothing to point to. It holds a garbage address." },
    { line: 2, ...main(JUNK, JUNK, "?", "?"), note: "The same for <code>y</code>. Declaring a pointer never gives you memory for the thing it should point to." },
    { line: 3, ...main(c("0x500", "new"), JUNK, "B:0", "?", [block(JUNK)], "x"), note: "<code>malloc</code> reserves room for one int, and <code>x</code> stores its address. Now <code>x</code> has a pointee. <code>y</code> still doesn't." },
    { line: 4, ...main(A, JUNK, "B:0", "?", [block(c("42", "new"))], "x"), note: "<b>Dereference</b> <code>x</code>: go to 0x500 and store 42 there." },
  ];
  if (crash) {
    return {
      label: "the crash",
      code: `int *x;
int *y;
x = malloc(sizeof(int));
*x = 42;
*y = 13;`,
      moments: [...start, { line: 5, ...main(A, c("?", "bad"), "B:0", "?", [block(c("42"))]), out: "zsh: segmentation fault  ./gar2\n", note: "Go to the address in <code>y</code>… but that's garbage! Usually the program crashes here. If you're <b>unlucky</b>, it doesn't, and quietly overwrites something else." }],
    };
  }
  return {
    label: "fixed",
    code: `int *x;
int *y;
x = malloc(sizeof(int));
*x = 42;
y = x;
*y = 13;
printf("%i\\n", *x);
free(x);`,
    moments: [...start,
      { line: 5, ...main(A, c("0x500", "new"), "B:0", "B:0", [block(c("42"))], "y"), note: "Copy the address: now both pointers <b>share</b> one pointee. No new int was made." },
      { line: 6, ...main(A, A, "B:0", "B:0", [block(c("13", "new"))], "y"), note: "Follow <code>y</code> and store 13. This time there's something at the other end of the arrow." },
      { line: 7, ...main(A, A, "B:0", "B:0", [block(c("13", "read"))], "x"), out: "13\n", note: "<code>*x</code> is 13 as well, because it's the same int." },
      { line: 8, ...main(A, A, "B:0", "B:0", [block(c("13"), true)], "bad"), out: "13\n", note: "One <code>malloc</code>, one <code>free</code>. Both arrows now lead to memory that isn't yours any more. Calling <code>free(y)</code> as well would free the <b>same</b> block twice: an error." },
    ],
  };
}

// ───────────── swap, by value and by reference ─────────────

function swapStory(byPointer: boolean): Story {
  const main = (x: Cell, y: Cell): Zone => ({ title: "main", blocks: [v("x", "0x7fc", x), v("y", "0x7f8", y)] });
  const swap = (a: Cell, b: Cell, tmp: Cell, gone = false, arrows: [Block["arrow"], Block["arrow"]] = ["", ""]): Zone => ({
    title: gone ? "swap has returned" : "swap", gone,
    blocks: [v("a", "0x7dc", a, byPointer && !gone ? "x:0" : undefined, arrows[0]), v("b", "0x7d8", b, byPointer && !gone ? "y:0" : undefined, arrows[1]), v("tmp", "0x7d4", tmp)],
  });
  const one = c("1");
  const two = c("2");
  const p = byPointer;
  const code = `int main(void)
{
    int x = 1;
    int y = 2;
    swap(${p ? "&x, &y" : "x, y"});
    printf("%i %i\\n", x, y);
}

void swap(int ${p ? "*" : ""}a, int ${p ? "*" : ""}b)
{
    int tmp = ${p ? "*" : ""}a;
    ${p ? "*" : ""}a = ${p ? "*" : ""}b;
    ${p ? "*" : ""}b = tmp;
}`;
  if (!p) {
    return {
      label: "copies (doesn't work)", code,
      moments: [
        { line: 4, stack: [main(c("1", "new"), c("2", "new"))], note: "<code>main</code> has its own <b>frame</b> on the stack, with <code>x</code> and <code>y</code> in it." },
        { line: 9, stack: [swap(c("1", "new"), c("2", "new"), JUNK), main(c("1", "read"), c("2", "read"))], note: "The call puts a new frame on top. <code>a</code> and <code>b</code> receive <b>copies</b> of the values 1 and 2." },
        { line: 11, stack: [swap(c("1", "read"), two, c("1", "new")), main(one, two)], note: "Pour the first glass into the temporary one: <code>tmp</code> is 1." },
        { line: 12, stack: [swap(c("2", "new"), c("2", "read"), one), main(one, two)], note: "<code>a</code> becomes 2." },
        { line: 13, stack: [swap(two, c("1", "new"), c("1", "read")), main(one, two)], note: "<code>b</code> becomes 1. <code>a</code> and <code>b</code> are swapped, perfectly. But look at <code>main</code>." },
        { line: 14, stack: [swap(two, one, one, true), main(one, two)], note: "<code>swap</code> returns, and its frame is given up. The numbers may still be there as garbage, but nobody looks at them any more." },
        { line: 6, stack: [main(c("1", "read"), c("2", "read"))], out: "1 2\n", note: "Nothing has changed in <code>main</code>. Only the copies were swapped." },
      ],
    };
  }
  const A = c("0x7fc");
  const B = c("0x7f8");
  return {
    label: "addresses (works)", code,
    moments: [
      { line: 4, stack: [main(c("1", "new"), c("2", "new"))], note: "The same start: <code>x</code> is at 0x7fc and <code>y</code> at 0x7f8." },
      { line: 9, stack: [swap(c("0x7fc", "new"), c("0x7f8", "new"), JUNK, false, ["hot", "hot"]), main(one, two)], note: "This time <code>main</code> passes <b>addresses</b>. They are copies as well, but a copy of an address still leads to the same place." },
      { line: 11, stack: [swap(A, B, c("1", "new"), false, ["hot", ""]), main(c("1", "read"), two)], note: "<code>*a</code>: go to <code>x</code> and read the 1. Put it into <code>tmp</code>." },
      { line: 12, stack: [swap(A, B, one, false, ["hot", "hot"]), main(c("2", "new"), c("2", "read"))], note: "Go to <code>y</code>, read the 2, then go to <code>x</code> and store it there. <code>swap</code> is changing a variable of <code>main</code>!" },
      { line: 13, stack: [swap(A, B, c("1", "read"), false, ["", "hot"]), main(two, c("1", "new"))], note: "Go to <code>y</code> and store the 1 from <code>tmp</code>." },
      { line: 14, stack: [swap(A, B, one, true), main(two, one)], note: "The frame of <code>swap</code> goes away. What it changed in <code>main</code> stays." },
      { line: 6, stack: [main(c("2", "read"), c("1", "read"))], out: "2 1\n", note: "Swapped!" },
    ],
  };
}

export const POINTER = [pointerStory()];
export const COPY = [sameAddress(), realCopy()];
export const BINKY = [binky(true), binky(false)];
export const SWAP = [swapStory(false), swapStory(true)];
