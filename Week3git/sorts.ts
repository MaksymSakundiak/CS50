/*
 * Week 3 (Algorithms): every sorting algorithm on the page, written so that it records what it does.
 * No DOM in here. The widgets in week3.ts play the recordings back.
 */

/** One moment of an algorithm at work. */
export interface Frame {
  a: number[];
  /** Indexes being compared right now. */
  compare: number[];
  /** Indexes that were just written. */
  moved: number[];
  /** The smallest so far, the pivot, or the value in hand. */
  special: number[];
  /** Indexes that are in their final place. */
  done: number[];
  /** The part being worked on (everything else is faded), or null for all of it. */
  range: [number, number] | null;
  /** Short labels under the bars, e.g. { 3: "pivot" }. */
  tags: Record<number, string>;
  line: number;
  note: string;
  comparisons: number;
  writes: number;
  /** Comparisons, writes and look-ups together: the clock of the race. */
  steps: number;
}

interface Marks {
  compare?: number[];
  moved?: number[];
  special?: number[];
  tags?: Record<number, string>;
}

class Tape {
  readonly frames: Frame[] = [];
  readonly a: number[];
  done = new Set<number>();
  range: [number, number] | null = null;
  comparisons = 0;
  writes = 0;
  steps = 0;

  constructor(input: number[]) {
    this.a = [...input];
  }
  snap(line: number, note: string, m: Marks = {}): void {
    this.frames.push({
      a: [...this.a], compare: m.compare ?? [], moved: m.moved ?? [], special: m.special ?? [], done: [...this.done],
      range: this.range, tags: m.tags ?? {}, line, note, comparisons: this.comparisons, writes: this.writes, steps: this.steps,
    });
  }
  /** Count one comparison. Returns its result, so it can be used directly in an if. */
  compared(result: boolean): boolean {
    this.comparisons++;
    this.steps++;
    return result;
  }
  write(i: number, value: number): void {
    this.a[i] = value;
    this.writes++;
    this.steps++;
  }
  swap(i: number, j: number): void {
    const t = this.a[i];
    this.write(i, this.a[j]);
    this.write(j, t);
  }
  finish(line = 0): Frame[] {
    this.done = new Set(this.a.keys());
    this.range = null;
    this.snap(line, `Sorted, after <b>${this.comparisons}</b> comparisons and <b>${this.writes}</b> writes.`);
    return this.frames;
  }
}

function selection(input: number[]): Frame[] {
  const t = new Tape(input);
  const { a } = t;
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let s = i;
    t.snap(3, `Round ${i + 1}. Start by assuming that <code>numbers[${i}]</code> (${a[i]}) is the smallest of what's left.`, { special: [s], tags: { [i]: "smallest" } });
    for (let j = i + 1; j < n; j++) {
      const smaller = t.compared(a[j] < a[s]);
      t.snap(6, `Is ${a[j]} smaller than ${a[s]}? <b>${smaller ? "Yes" : "No"}</b>.`, { compare: [j], special: [s], tags: { [s]: "smallest", [j]: "j" } });
      if (smaller) {
        s = j;
        t.snap(8, `Remember its index: the smallest so far is at ${j}.`, { special: [s], tags: { [s]: "smallest" } });
      }
    }
    const v = a[s];
    const from = a[i];
    t.swap(i, s);
    t.done.add(i);
    t.snap(11, s === i ? `${v} is already in the right place, so it's "swapped" with itself.` : `Swap ${v} with ${from}. ${v} is now in its final place.`, { moved: [i, s] });
  }
  return t.finish();
}

function bubble(input: number[]): Frame[] {
  const t = new Tape(input);
  const { a } = t;
  for (let last = a.length - 1; last > 0; last--) {
    let swapped = false;
    t.snap(3, `New pass, up to index ${last}. No swaps yet.`);
    for (let i = 0; i < last; i++) {
      const wrong = t.compared(a[i] > a[i + 1]);
      t.snap(6, `Is ${a[i]} larger than ${a[i + 1]}? <b>${wrong ? "Yes, wrong order" : "No, leave them"}</b>.`, { compare: [i, i + 1], tags: { [i]: "i", [i + 1]: "i + 1" } });
      if (wrong) {
        t.swap(i, i + 1);
        swapped = true;
        t.snap(8, `Swap them. ${a[i + 1]} bubbles one place to the right.`, { moved: [i, i + 1], tags: { [i]: "i", [i + 1]: "i + 1" } });
      }
    }
    if (!swapped) {
      t.snap(14, "A whole pass without a swap: everything is in order, so <b>quit early</b>.");
      return t.finish(14);
    }
    t.done.add(last);
    t.snap(12, `${a[last]} has bubbled up to its final place.`);
  }
  return t.finish();
}

/** Insertion sort of a[lo..hi] with a gap (1 = the normal one). Lines: [take, check, shift, put]. */
function insertInto(t: Tape, lo: number, hi: number, gap: number, lines: [number, number, number, number]): void {
  const { a } = t;
  for (let i = lo + gap; i <= hi; i++) {
    const value = a[i];
    let j = i;
    t.snap(lines[0], `Take ${value} in hand. ${gap === 1 ? "Everything to its left is already sorted." : `Compare it only with numbers ${gap} places apart.`}`, { special: [i], tags: { [i]: "value" } });
    while (j >= lo + gap) {
      const bigger = t.compared(a[j - gap] > value);
      t.snap(lines[1], `Is ${a[j - gap]} larger than ${value}? <b>${bigger ? "Yes" : "No, so stop here"}</b>.`, { compare: [j - gap], special: [j], tags: { [j]: "value", [j - gap]: gap === 1 ? "j - 1" : "j - gap" } });
      if (!bigger) break;
      t.write(j, a[j - gap]);
      a[j - gap] = value; // the hole: shown with the value that will end up in it
      t.snap(lines[2], `Move ${a[j]} ${gap === 1 ? "one place" : `${gap} places`} to the right to make room.`, { moved: [j], special: [j - gap], tags: { [j - gap]: "value" } });
      j -= gap;
    }
    t.write(j, value);
    t.snap(lines[3], `Put ${value} down at index ${j}.`, { moved: [j] });
  }
}

function insertion(input: number[]): Frame[] {
  const t = new Tape(input);
  insertInto(t, 0, input.length - 1, 1, [3, 5, 7, 10]);
  return t.finish();
}

function shell(input: number[]): Frame[] {
  const t = new Tape(input);
  let gap = 1;
  while (3 * gap + 1 < input.length) gap = 3 * gap + 1;
  for (; gap > 0; gap = Math.floor(gap / 3)) {
    t.snap(1, gap === 1 ? "The gap is <b>1</b>: from here on it's a normal insertion sort, but the array is almost sorted already." : `The gap is <b>${gap}</b>.`);
    insertInto(t, 0, input.length - 1, gap, [5, 7, 9, 12]);
  }
  return t.finish();
}

function quick(input: number[]): Frame[] {
  const t = new Tape(input);
  const { a } = t;
  const sort = (low: number, high: number): void => {
    if (low > high) return;
    t.range = [low, high];
    if (low === high) {
      t.done.add(low);
      t.snap(5, `Only ${a[low]} left in this part: nothing to sort.`);
      return;
    }
    const mid = low + Math.floor((high - low) / 2);
    const pivot = a[mid];
    t.snap(7, `Sort index ${low} to ${high}. The middle element, <b>${pivot}</b>, is the pivot.`, { special: [mid], tags: { [mid]: "pivot" } });
    t.swap(mid, high);
    t.snap(7, "Park the pivot at the end.", { special: [high], moved: mid === high ? [] : [mid], tags: { [high]: "pivot" } });
    let border = low;
    for (let i = low; i < high; i++) {
      const smaller = t.compared(a[i] < pivot);
      t.snap(12, `Is ${a[i]} smaller than ${pivot}? <b>${smaller ? "Yes" : "No, leave it"}</b>.`, { compare: [i], special: [high], tags: { [border]: "border", [i]: i === border ? "i, border" : "i", [high]: "pivot" } });
      if (smaller) {
        t.swap(i, border);
        border++;
        t.snap(15, `Move ${a[border - 1]} in front of the border.`, { moved: [border - 1, i], special: [high], tags: border === high ? { [high]: "pivot" } : { [border]: "border", [high]: "pivot" } });
      }
    }
    t.swap(border, high);
    t.done.add(border);
    t.snap(18, `Put the pivot at the border. Smaller numbers are on its left, the others on its right, so <b>${pivot} is in its final place</b>.`, { moved: [border, high], tags: { [border]: "pivot" } });
    sort(low, border - 1);
    sort(border + 1, high);
  };
  sort(0, a.length - 1);
  return t.finish();
}

function heap(input: number[]): Frame[] {
  const t = new Tape(input);
  const { a } = t;
  const n = a.length;
  const sink = (start: number, size: number, line: number): void => {
    let parent = start;
    while (2 * parent + 1 < size) {
      let child = 2 * parent + 1;
      if (child + 1 < size && t.compared(a[child + 1] > a[child])) child++;
      const fine = t.compared(a[parent] >= a[child]);
      t.snap(line, `Compare ${a[parent]} with its largest child, ${a[child]}: ${fine ? "the parent is larger, <b>fine</b>" : "the child is larger, <b>swap</b>"}.`, { compare: [parent, child], tags: { [parent]: "parent", [child]: "child" } });
      if (fine) return;
      t.swap(parent, child);
      t.snap(line, `${a[child]} sinks one level down.`, { moved: [parent, child] });
      parent = child;
    }
  };
  t.snap(1, "First goal: make every parent at least as large as its children.");
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) sink(i, n, 4);
  t.snap(6, `Now it's a heap, so the largest number, <b>${a[0]}</b>, is at the top.`, { special: [0], tags: { 0: "largest" } });
  for (let last = n - 1; last > 0; last--) {
    const top = a[0];
    t.swap(0, last);
    t.done.add(last);
    t.range = [0, last - 1];
    t.snap(9, `Swap the top with the last element of the heap. ${top} is in its final place, and the heap is one smaller.`, { moved: [0, last] });
    sink(0, last, 10);
  }
  return t.finish();
}

function mergeStep(t: Tape, left: number, middle: number, right: number): void {
  const { a } = t;
  const L = a.slice(left, middle + 1);
  const R = a.slice(middle + 1, right + 1);
  t.range = [left, right];
  let i = 0;
  let j = 0;
  for (let k = left; k <= right; k++) {
    const takeLeft = j >= R.length || (i < L.length && t.compared(L[i] <= R[j]));
    t.write(k, takeLeft ? L[i++] : R[j++]);
    t.steps++; // every number is also copied back from the second array
    // what hasn't been taken yet, in order, so that the bars always show each number exactly once
    [...L.slice(i), ...R.slice(j)].forEach((v, x) => { a[k + 1 + x] = v; });
    t.snap(10, `Merge: take ${a[k]}.`, { moved: [k], compare: k < right ? [k + 1] : [] });
  }
}

function merge(input: number[]): Frame[] {
  const t = new Tape(input);
  const sort = (left: number, right: number): void => {
    if (left >= right) return;
    const middle = left + Math.floor((right - left) / 2);
    sort(left, middle);
    sort(middle + 1, right);
    mergeStep(t, left, middle, right);
  };
  sort(0, input.length - 1);
  return t.finish();
}

/** Real Timsort uses blocks of about 32. The demos have too few bars for that, so they use 8. */
function tim(input: number[]): Frame[] {
  const RUN = 8;
  const t = new Tape(input);
  const n = input.length;
  for (let left = 0; left < n; left += RUN) {
    const right = Math.min(left + RUN - 1, n - 1);
    t.range = [left, right];
    insertInto(t, left, right, 1, [0, 0, 0, 0]);
  }
  for (let size = RUN; size < n; size *= 2) {
    for (let left = 0; left + size < n; left += 2 * size) {
      const middle = left + size - 1;
      if (t.compared(t.a[middle] > t.a[middle + 1])) mergeStep(t, left, middle, Math.min(middle + size, n - 1));
    }
  }
  return t.finish();
}

function radix(input: number[]): Frame[] {
  const t = new Tape(input);
  const { a } = t;
  const max = Math.max(0, ...input);
  for (let place = 1; Math.floor(max / place) > 0; place *= 10) {
    const digit = (v: number) => Math.floor(v / place) % 10;
    a.forEach((v, i) => {
      t.steps++;
      t.snap(0, `Digit of ${v}: ${digit(v)}.`, { compare: [i] });
    });
    const before = [...a];
    const sorted = before.map((v, i) => ({ v, i })).sort((x, y) => digit(x.v) - digit(y.v) || x.i - y.i).map((x) => x.v);
    const rest = [...before];
    sorted.forEach((v, k) => {
      t.write(k, v);
      t.steps++; // copied back
      rest.splice(rest.indexOf(v), 1);
      rest.forEach((r, x) => { a[k + 1 + x] = r; });
      t.snap(0, `Collect ${v}.`, { moved: [k] });
    });
  }
  return t.finish();
}

export interface Algorithm {
  name: string;
  run: (input: number[]) => Frame[];
  /** The C code whose lines the frames refer to ("" if there's no step-by-step demo). */
  code: string;
}

export const ALGORITHMS = {
  selection: {
    name: "Selection sort", run: selection,
    code: `for (int i = 0; i < length - 1; i++)
{
    int smallest = i;
    for (int j = i + 1; j < length; j++)
    {
        if (numbers[j] < numbers[smallest])
        {
            smallest = j;
        }
    }
    swap(numbers, i, smallest);
}`,
  },
  bubble: {
    name: "Bubble sort", run: bubble,
    code: `for (int last = length - 1; last > 0; last--)
{
    bool swapped = false;
    for (int i = 0; i < last; i++)
    {
        if (numbers[i] > numbers[i + 1])
        {
            swap(numbers, i, i + 1);
            swapped = true;
        }
    }
    if (!swapped)
    {
        return;
    }
}`,
  },
  insertion: {
    name: "Insertion sort", run: insertion,
    code: `for (int i = 1; i < length; i++)
{
    int value = numbers[i];
    int j = i;
    while (j > 0 && numbers[j - 1] > value)
    {
        numbers[j] = numbers[j - 1];
        j--;
    }
    numbers[j] = value;
}`,
  },
  shell: {
    name: "Shell sort", run: shell,
    code: `while (gap > 0)
{
    for (int i = gap; i < length; i++)
    {
        int value = numbers[i];
        int j = i;
        while (j >= gap && numbers[j - gap] > value)
        {
            numbers[j] = numbers[j - gap];
            j -= gap;
        }
        numbers[j] = value;
    }
    gap /= 3;
}`,
  },
  quick: {
    name: "Quick sort", run: quick,
    code: `void quick_sort(int numbers[], int low, int high)
{
    if (low >= high)
    {
        return;
    }
    swap(numbers, low + (high - low) / 2, high);
    int pivot = numbers[high];
    int border = low;
    for (int i = low; i < high; i++)
    {
        if (numbers[i] < pivot)
        {
            swap(numbers, i, border);
            border++;
        }
    }
    swap(numbers, border, high);
    quick_sort(numbers, low, border - 1);
    quick_sort(numbers, border + 1, high);
}`,
  },
  heap: {
    name: "Heap sort", run: heap,
    code: `// 1. build the heap
for (int i = length / 2 - 1; i >= 0; i--)
{
    sink(numbers, i, length);
}
// 2. take out the largest, again and again
for (int last = length - 1; last > 0; last--)
{
    swap(numbers, 0, last);
    sink(numbers, 0, last);
}`,
  },
  merge: { name: "Merge sort", run: merge, code: "" },
  tim: { name: "Timsort", run: tim, code: "" },
  radix: { name: "Radix sort", run: radix, code: "" },
} satisfies Record<string, Algorithm>;

export type AlgorithmKey = keyof typeof ALGORITHMS;

// ───────────────────────────── merge sort as a tree ─────────────────────────────

export interface TreeCell {
  v: number | null;
  state: "" | "compare" | "taken" | "moved" | "sorted";
  /** First cell of a group (there's a gap before it). */
  first: boolean;
}

export interface TreeFrame {
  /** rows[0] is the whole array, rows[1] the halves, and so on. null = not split that far yet. */
  rows: (TreeCell | null)[][];
  line: number;
  note: string;
  comparisons: number;
  calls: number;
}

export const MERGE_CODE = `void merge_sort(int numbers[], int left, int right)
{
    if (left >= right)
    {
        return;
    }
    int middle = left + (right - left) / 2;
    merge_sort(numbers, left, middle);
    merge_sort(numbers, middle + 1, right);
    merge(numbers, left, middle, right);
}`;

export function mergeTree(input: number[]): TreeFrame[] {
  const n = input.length;
  const levels = Math.ceil(Math.log2(Math.max(1, n))) + 1;
  const rows: (TreeCell | null)[][] = Array.from({ length: levels }, () => Array<TreeCell | null>(n).fill(null));
  const frames: TreeFrame[] = [];
  let comparisons = 0;
  let calls = 0;
  const snap = (line: number, note: string) => frames.push({ rows: rows.map((r) => r.map((c) => (c ? { ...c } : null))), line, note, comparisons, calls });
  const place = (depth: number, left: number, values: number[]) => values.forEach((v, k) => { rows[depth][left + k] = { v, state: "", first: k === 0 }; });

  const sort = (values: number[], left: number, depth: number): number[] => {
    calls++;
    if (values.length === 1) {
      rows[depth][left]!.state = "sorted";
      snap(5, `Only one number, ${values[0]}: already sorted. <b>Return.</b>`);
      return values;
    }
    const half = Math.ceil(values.length / 2);
    place(depth + 1, left, values.slice(0, half));
    place(depth + 1, left + half, values.slice(half));
    snap(7, `Split [${values.join(" ")}] into [${values.slice(0, half).join(" ")}] and [${values.slice(half).join(" ")}]. Sort the left half first.`);
    const L = sort(values.slice(0, half), left, depth + 1);
    const R = sort(values.slice(half), left + half, depth + 1);

    const out: number[] = [];
    const child = rows[depth + 1];
    values.forEach((_, k) => { rows[depth][left + k]!.v = null; });
    snap(10, `Both halves are sorted. Now merge [${L.join(" ")}] and [${R.join(" ")}].`);
    let i = 0;
    let j = 0;
    while (i < L.length || j < R.length) {
      const both = i < L.length && j < R.length;
      if (both) {
        comparisons++;
        child[left + i]!.state = "compare";
        child[left + half + j]!.state = "compare";
        snap(10, `Compare the first remaining numbers: ${L[i]} and ${R[j]}. The smaller one is <b>${Math.min(L[i], R[j])}</b>.`);
        child[left + i]!.state = "sorted";
        child[left + half + j]!.state = "sorted";
      }
      const takeLeft = j >= R.length || (i < L.length && L[i] <= R[j]);
      const v = takeLeft ? L[i] : R[j];
      child[takeLeft ? left + i++ : left + half + j++]!.state = "taken";
      const target = rows[depth][left + out.length]!;
      target.v = v;
      target.state = "moved";
      out.push(v);
      snap(10, both ? `Take ${v}.` : `The other half is used up, so ${v} simply follows.`);
      target.state = "sorted";
    }
    snap(11, `[${out.join(" ")}] is sorted.`);
    return out;
  };

  place(0, 0, input);
  snap(1, "The whole array. Is it only one number? No, so split it.");
  const result = sort([...input], 0, 0);
  rows.slice(1).forEach((r) => r.forEach((c) => { if (c) c.state = "taken"; }));
  snap(11, `Done: [${result.join(" ")}], after <b>${comparisons}</b> comparisons.`);
  return frames;
}
