/*
 * Pictures of memory: stack frames on the left, blocks from malloc on the right,
 * and an arrow for every pointer. Used by the step-by-step stories and some widgets of Week 4.
 */
import { el, segmented } from "../assets/ts/dom.js";
import { CodeView, panel, Player, term } from "../assets/ts/widgets.js";

/** junk = garbage value, new = just written, read = being read, nul = '\0', bad = an error happens here */
export type CellState = "" | "junk" | "new" | "read" | "nul" | "bad";
export interface Cell { v: string; state?: CellState }

export interface Block {
  id: string;
  name: string;
  /** address of the first byte, e.g. "0x7fc" */
  addr: string;
  cells: Cell[];
  /** what a pointer points to: "id:index" of a cell, or "?" for a garbage address */
  to?: string;
  arrow?: "" | "hot" | "bad";
  /** after free, or after the function has returned */
  gone?: boolean;
  /** show the address of every cell, not only of the first */
  each?: boolean;
}
export interface Zone { title: string; blocks: Block[]; gone?: boolean }
export interface Scene { stack: Zone[]; heap?: Zone[] }

const hex = (n: number) => `0x${n.toString(16)}`;

export class MemoryView {
  readonly root = el("div", { class: "scene" });
  private readonly left = el("div", { class: "scene-col" });
  private readonly right = el("div", { class: "scene-col" });
  private readonly svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  private scene: Scene = { stack: [] };

  constructor() {
    this.svg.setAttribute("class", "scene-arrows");
    this.svg.setAttribute("aria-hidden", "true");
    this.root.append(this.left, this.right, this.svg);
    new ResizeObserver(() => this.arrows()).observe(this.root);
  }

  set(scene: Scene): void {
    this.scene = scene;
    this.root.classList.toggle("solo", !scene.heap);
    this.left.replaceChildren(...scene.stack.map((z) => this.zone(z, false)));
    this.right.replaceChildren(...(scene.heap ?? []).map((z) => this.zone(z, true)));
    this.right.hidden = !scene.heap;
    this.arrows();
  }

  private zone(z: Zone, heap: boolean): HTMLElement {
    return el("div", { class: `zone ${heap ? "heap" : "frame"} ${z.gone ? "gone" : ""}` }, el("div", { class: "zone-title" }, z.title), ...z.blocks.map((b) => (heap ? this.block(b) : this.variable(b))));
  }
  private cell(b: Block, i: number): HTMLElement {
    const c = b.cells[i];
    return el("span", { class: `box ${c.state ?? ""}`, "data-at": `${b.id}:${i}` }, c.v);
  }
  private variable(b: Block): HTMLElement {
    return el("div", { class: `var ${b.gone ? "gone" : ""}` }, el("span", { class: "var-name" }, el("b", {}, b.name), el("small", {}, b.addr)), this.cell(b, 0));
  }
  private block(b: Block): HTMLElement {
    const first = parseInt(b.addr, 16);
    const cells = b.cells.map((_, i) => el("span", { class: "hcell" }, this.cell(b, i), b.each || i === 0 ? el("small", {}, hex(first + i)) : null));
    return el("div", { class: `hblock ${b.gone ? "gone" : ""} ${b.each ? "each" : ""}` }, el("small", { class: "hname" }, b.name), el("div", { class: "hcells" }, ...cells));
  }

  /** Arrows are measured from the finished layout, so they also fit on a phone. */
  private arrows(): void {
    const box = this.root.getBoundingClientRect();
    if (!box.width) return;
    this.svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const at = (key: string) => {
      const e = this.root.querySelector(`[data-at="${key}"]`);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { left: r.left - box.left, right: r.right - box.left, y: r.top - box.top + r.height / 2, onLeft: this.left.contains(e) };
    };
    const links = this.scene.stack.flatMap((z) => z.blocks.filter((b) => b.to).map((b) => ({ from: `${b.id}:0`, to: b.to!, cls: b.arrow ?? "" })));
    const arriving = new Map<string, number>();
    links.forEach((l) => arriving.set(l.to, (arriving.get(l.to) ?? 0) + 1));
    const used = new Map<string, number>();
    let bend = 0;
    this.svg.innerHTML = links.map((l) => {
      const a = at(l.from);
      if (!a) return "";
      if (l.to === "?") {
        const [x, y] = [a.right, a.y];
        return `<g class="bad"><path class="lost" d="M${x} ${y} q8 -9 15 0 t15 0"/><text x="${x + 34}" y="${y + 5}">?</text></g>`;
      }
      const b = at(l.to);
      if (!b) return "";
      const k = used.get(l.to) ?? 0;
      used.set(l.to, k + 1);
      const y = b.y + (k - (arriving.get(l.to)! - 1) / 2) * 11;
      const tip = (x: number, dir: number) => `<path class="tip" d="M${x} ${y} l${dir * 8} -4.5 v9 z"/>`;
      if (b.onLeft) {
        // both in the stack: go around on the right-hand side
        const w = 30 + 20 * bend++;
        return `<g class="${l.cls}"><path d="M${a.right} ${a.y} C${a.right + w} ${a.y} ${b.right + w} ${y} ${b.right + 9} ${y}"/>${tip(b.right + 2, 1)}</g>`;
      }
      const mid = Math.max(12, (b.left - a.right) / 2);
      return `<g class="${l.cls}"><path d="M${a.right} ${a.y} C${a.right + mid} ${a.y} ${b.left - mid} ${y} ${b.left - 9} ${y}"/>${tip(b.left - 2, -1)}</g>`;
    }).join("");
  }
}

// ───────────────────────────── stories: code + picture, step by step ─────────────────────────────

export interface Moment extends Scene {
  /** the line that has just run (0 = none) */
  line: number;
  note: string;
  /** what the terminal shows so far */
  out?: string;
}
export interface Story { label: string; code: string; moments: Moment[] }

/** A widget that plays one or more stories. */
export function storyDemo(stories: Story[]): (body: HTMLElement) => void {
  return (body) => {
    let story = stories[0];
    const view = new MemoryView();
    const code = new CodeView(story.code);
    const note = el("div", { class: "explain-box", style: "margin-top:0" });
    const out = term();
    const outPanel = panel("Terminal", out);
    const show = (k: number) => {
      const m = story.moments[k];
      view.set(m);
      code.mark(m.line ? [m.line] : []);
      note.innerHTML = m.note;
      out.textContent = m.out ?? "";
    };
    const player = new Player(show, 1900);
    // Reserve room for the tallest step, so that the page doesn't jump while the story plays.
    const reserve = () => {
      [view.root, note].forEach((e) => (e.style.minHeight = ""));
      const tallest = [0, 0];
      story.moments.forEach((_, k) => {
        show(k);
        tallest[0] = Math.max(tallest[0], view.root.offsetHeight);
        tallest[1] = Math.max(tallest[1], note.offsetHeight);
      });
      view.root.style.minHeight = `${tallest[0]}px`;
      note.style.minHeight = `${tallest[1]}px`;
      show(player.position);
    };
    const load = (s: Story) => {
      story = s;
      code.set(s.code);
      outPanel.hidden = !s.moments.some((m) => m.out);
      player.load(s.moments.length);
      reserve();
    };
    if (stories.length > 1) body.append(el("div", { class: "controls" }, segmented(stories.map((s, i) => ({ value: String(i), label: s.label })), "0", (v) => load(stories[Number(v)]))));
    body.append(view.root, player.root, el("div", { class: "widget-grid" }, code.root, el("div", { style: "display:grid;gap:12px" }, panel("What's happening", note), outPanel)));
    load(story);
    let width = body.clientWidth;
    new ResizeObserver(() => {
      if (body.clientWidth === width) return;
      width = body.clientWidth;
      reserve();
    }).observe(body);
  };
}
