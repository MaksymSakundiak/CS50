/*
 * Drawings of nodes and pointers for Week 5: linked lists, trees and tries.
 * A scene says which nodes there are and in which column and row they belong. The view draws them
 * as SVG, and lets them glide to their new places when the next scene comes.
 */
import { el } from "../assets/ts/dom.js";
import type { View } from "../assets/ts/story.js";

/** new = just written, read = being looked at, good = found / on the right path, bad = an error happens here, junk = garbage value */
export type Mark = "" | "new" | "read" | "good" | "bad" | "junk";
export type Shape = "round" | "node" | "var";

export interface GNode {
  id: string;
  /** column and row, counted from 0. Fractions are fine: 0.5 is between the first two */
  x: number;
  y: number;
  /** round: in a tree. node: with two compartments, number and next. var: a pointer variable */
  shape: Shape;
  text: string;
  mark?: Mark;
  /** node: what's in the next compartment */
  next?: string;
  nextMark?: Mark;
  /** node: its address. var: its name */
  label?: string;
  /** gone: freed. lost: nothing points to it any more. dim: not important at the moment */
  state?: "" | "gone" | "lost" | "dim";
  /** round: a second ring, e.g. "a word ends here" */
  ring?: boolean;
}
export interface GLink {
  from: string;
  to: string;
  mark?: "" | "hot" | "good" | "bad" | "dim";
}
export interface Graph {
  cols: number;
  rows: number;
  nodes: GNode[];
  links: GLink[];
  rowHeight?: number;
  /** columns never get wider than this, so that small trees stay together */
  maxSlot?: number;
}

interface Spot { x: number; y: number }

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r1 = (n: number) => Math.round(n * 10) / 10;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

export class GraphView implements View<Graph> {
  readonly root = el("div", { class: "graph" });
  private scene: Graph = { cols: 1, rows: 1, nodes: [], links: [] };
  /** where the nodes are right now, also in the middle of an animation */
  private at = new Map<string, Spot>();
  private raf = 0;
  private width = 0;

  /** pick: makes the nodes clickable */
  constructor(private readonly pick?: (id: string) => void) {
    new ResizeObserver(() => {
      if (this.root.clientWidth !== this.width) this.set(this.scene, true);
    }).observe(this.root);
    if (!pick) return;
    const choose = (e: Event) => {
      const id = (e.target as Element).closest("[data-id]")?.getAttribute("data-id");
      if (id) pick(id);
      return Boolean(id);
    };
    this.root.addEventListener("click", choose);
    this.root.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && choose(e)) e.preventDefault();
    });
  }

  set(scene: Graph, instant = false): void {
    cancelAnimationFrame(this.raf);
    this.scene = scene;
    this.width = this.root.clientWidth || 640;
    const from = new Map(this.at);
    const to = this.places();
    const fresh = new Set(scene.nodes.filter((n) => !from.has(n.id)).map((n) => n.id));
    const still = scene.nodes.every((n) => {
      const a = from.get(n.id);
      const b = to.get(n.id)!;
      return a && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;
    });
    if (instant || still || calm.matches || from.size === 0) {
      this.at = to;
      this.draw(fresh, 1);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 340));
      const ease = 1 - (1 - t) ** 3;
      this.at = new Map(scene.nodes.map((n): [string, Spot] => {
        const b = to.get(n.id)!;
        const a = from.get(n.id) ?? b;
        return [n.id, { x: a.x + (b.x - a.x) * ease, y: a.y + (b.y - a.y) * ease }];
      }));
      this.draw(fresh, ease);
      if (t < 1) this.raf = requestAnimationFrame(tick);
    };
    tick(start); // the first picture right away, so that what you can click always belongs to this scene
  }

  private get rowHeight(): number {
    return this.scene.rowHeight ?? 84;
  }
  private get slot(): number {
    return Math.min(this.width / this.scene.cols, this.scene.maxSlot ?? 150);
  }
  private places(): Map<string, Spot> {
    const left = (this.width - this.slot * this.scene.cols) / 2;
    return new Map(this.scene.nodes.map((n): [string, Spot] => [n.id, { x: left + (n.x + 0.5) * this.slot, y: (n.y + 0.5) * this.rowHeight }]));
  }

  /** The size of a shape, and the heights and columns where arrows start and end. */
  private box(n: GNode) {
    const { x, y } = this.at.get(n.id)!;
    if (n.shape === "round") {
      const r = Math.max(13, Math.min(17, this.slot * 0.45));
      return { x, y, w: 2 * r, h: 2 * r, left: x - r, right: x + r, top: y - r, bottom: y + r, mid: y, split: x, next: x, entry: x };
    }
    if (n.shape === "var") {
      const w = Math.min(64, this.slot - 6);
      return { x, y, w, h: 26, left: x - w / 2, right: x + w / 2, top: y - 6, bottom: y + 20, mid: y + 7, split: x, next: x, entry: x };
    }
    const w = Math.min(104, this.slot - Math.max(10, Math.min(36, this.slot * 0.22)));
    const left = x - w / 2;
    const split = left + w * 0.42;
    return { x, y, w, h: 44, left, right: left + w, top: y - 22, bottom: y + 22, mid: y + 7, split, next: (split + left + w) / 2, entry: left + w * 0.24 };
  }

  private draw(fresh: Set<string>, opacity: number): void {
    const focused = this.root.contains(document.activeElement) ? document.activeElement?.getAttribute("data-id") : null;
    const byId = new Map(this.scene.nodes.map((n) => [n.id, n]));
    const height = this.scene.rows * this.rowHeight;
    const fade = (...ids: string[]) => (opacity < 1 && ids.some((id) => fresh.has(id)) ? ` opacity="${r1(opacity)}"` : "");

    // several arrows that arrive at the same node share its upper edge
    const arriving = new Map<string, GLink[]>();
    for (const l of this.scene.links) arriving.set(l.to, [...(arriving.get(l.to) ?? []), l]);

    const links = this.scene.links.map((l) => {
      const a = byId.get(l.from);
      const b = byId.get(l.to);
      if (!a || !b) return "";
      const group = (inner: string) => `<g class="link ${l.mark ?? ""}"${fade(l.from, l.to)}>${inner}</g>`;
      const [p, q] = [this.box(a), this.box(b)];
      if (a.shape === "round") return group(`<path d="M${r1(p.x)} ${r1(p.y)} L${r1(q.x)} ${r1(q.y)}"/>`);
      const down = (x: number, y: number) => `<path class="tip" d="M${r1(x)} ${r1(y)} l-4.5 -8 h9 z"/>`;
      const up = (x: number, y: number) => `<path class="tip" d="M${r1(x)} ${r1(y)} l-4.5 8 h9 z"/>`;
      const right = (x: number, y: number) => `<path class="tip" d="M${r1(x)} ${r1(y)} l-8 -4.5 v9 z"/>`;
      const left = (x: number, y: number) => `<path class="tip" d="M${r1(x)} ${r1(y)} l8 -4.5 v9 z"/>`;
      if (a.shape === "var" && Math.abs(p.y - q.y) < this.rowHeight * 0.3) {
        return p.x < q.x
          ? group(`<path d="M${r1(p.right)} ${r1(p.mid)} L${r1(q.left - 7)} ${r1(q.mid)}"/>${right(q.left, q.mid)}`)
          : group(`<path d="M${r1(p.left)} ${r1(p.mid)} L${r1(q.right + 7)} ${r1(q.mid)}"/>${left(q.right, q.mid)}`);
      }
      if (a.shape === "var") {
        const all = arriving.get(l.to)!.filter((k) => byId.get(k.from)?.shape === "var");
        const ends = all.map((k) => this.at.get(k.from)!.x);
        const order = ends.filter((x) => x < p.x).length + all.slice(0, all.indexOf(l)).filter((_, i) => ends[i] === p.x).length;
        const x = q.left + (q.w * (order + 1)) / (all.length + 1);
        const bend = (q.top - p.bottom) * 0.55;
        return group(`<path d="M${r1(p.x)} ${r1(p.bottom)} C${r1(p.x)} ${r1(p.bottom + bend)} ${r1(x)} ${r1(q.top - 8 - bend)} ${r1(x)} ${r1(q.top - 7)}"/>${down(x, q.top)}`);
      }
      if (a === b) {
        return group(`<path d="M${r1(p.right)} ${r1(p.mid)} c20 0 20 ${-p.h - 12} ${r1(-p.w * 0.3)} ${-p.h - 12} s${r1(-p.w * 0.2)} 6 ${r1(-p.w * 0.2)} 14"/>${down(p.right - p.w * 0.5, p.top)}`);
      }
      if (Math.abs(p.y - q.y) < this.rowHeight * 0.3) {
        const between = this.scene.nodes.some((n) => n.shape === "node" && n !== a && n !== b && Math.abs(this.at.get(n.id)!.y - p.y) < 10 && this.at.get(n.id)!.x > p.x && this.at.get(n.id)!.x < q.x);
        if (q.left > p.right && !between) return group(`<path d="M${r1(p.right)} ${r1(p.mid)} L${r1(q.left - 7)} ${r1(q.mid)}"/>${right(q.left, q.mid)}`);
        // over the heads of the nodes in between, or backwards
        const lift = Math.min(32, 20 + Math.abs(q.x - p.x) * 0.06);
        return group(`<path d="M${r1(p.next)} ${r1(p.top)} C${r1(p.next)} ${r1(p.top - lift)} ${r1(q.entry)} ${r1(q.top - lift - 6)} ${r1(q.entry)} ${r1(q.top - 7)}"/>${down(q.entry, q.top)}`);
      }
      const below = q.y > p.y;
      const [y1, y2] = below ? [p.bottom, q.top - 7] : [p.top, q.bottom + 7];
      const bend = (y2 - y1) * 0.5;
      return group(`<path d="M${r1(p.next)} ${r1(y1)} C${r1(p.next)} ${r1(y1 + bend)} ${r1(q.entry)} ${r1(y2 - bend)} ${r1(q.entry)} ${r1(y2)}"/>${below ? down(q.entry, q.top) : up(q.entry, q.bottom)}`);
    });

    const nodes = this.scene.nodes.map((n) => {
      const b = this.box(n);
      const attrs = this.pick && n.shape === "round" ? ` data-id="${n.id}" role="button" tabindex="0" aria-label="node ${esc(n.text)}"` : "";
      return `<g class="g-${n.shape} ${n.state ?? ""}"${attrs}${fade(n.id)}>${this.inside(n, b)}</g>`;
    });

    this.root.innerHTML = `<svg width="100%" height="${height}" viewBox="0 0 ${this.width} ${height}" ${this.pick ? "" : 'aria-hidden="true"'}>${links.join("")}${nodes.join("")}</svg>`;
    if (focused) this.root.querySelector<SVGElement>(`[data-id="${focused}"]`)?.focus({ preventScroll: true });
  }

  private inside(n: GNode, b: ReturnType<GraphView["box"]>): string {
    const text = (x: number, y: number, s: string, size: number, cls = "") => `<text class="${cls}" x="${r1(x)}" y="${r1(y)}" dy=".35em" font-size="${size}">${esc(s)}</text>`;
    const rect = (x: number, y: number, w: number, h: number, cls: string, rx = 5) => `<rect class="${cls}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${rx}"/>`;
    if (n.shape === "round") {
      const r = b.w / 2;
      const ring = n.ring ? `<circle class="g-ring" cx="${r1(b.x)}" cy="${r1(b.y)}" r="${r1(r + 3.5)}"/>` : "";
      return `${ring}<circle class="g-cell ${n.mark ?? ""}" cx="${r1(b.x)}" cy="${r1(b.y)}" r="${r1(r)}"/>${text(b.x, b.y, n.text, n.text.length > 2 ? 11 : 13.5, `on-${n.mark ?? ""}`)}`;
    }
    const small = b.w < 62;
    if (n.shape === "var") {
      const mark = n.mark ?? "";
      return `${text(b.x, b.top - 11, n.label ?? "", 13, "g-name")}${rect(b.left, b.top, b.w, b.h, `g-cell ${mark}`)}${text(b.x, b.mid, n.text, b.w < 46 ? 10 : 12, `on-${mark}`)}`;
    }
    const address = small && n.next?.startsWith("0x") ? "•" : n.next ?? "";
    return [
      rect(b.left, b.top, b.w, b.h, "g-frame", 7),
      text(b.left + b.w / 2, b.top + 8, n.label ?? "", small ? 9 : 10, "g-address"),
      rect(b.left + 2, b.top + 16, b.split - b.left - 3, b.h - 18, `g-cell ${n.mark ?? ""}`, 4),
      rect(b.split + 1, b.top + 16, b.right - b.split - 3, b.h - 18, `g-cell ${n.nextMark ?? ""}`, 4),
      text((b.left + b.split) / 2 + 0.5, b.mid + 0.5, n.text, n.text.length > 3 ? 10 : n.text.length > 2 ? 12 : 14, `strong on-${n.mark ?? ""}`),
      text(b.next, b.mid + 0.5, address, address === "•" ? 16 : small ? 8.5 : 12, `on-${n.nextMark ?? ""}`),
    ].join("");
  }
}
