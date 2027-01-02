/** Building blocks shared by the interactive widgets of every week. */
import { el, segmented } from "./dom.js";
import { renderCode } from "./runner.js";

/** A read-only code listing whose lines can be highlighted / dimmed. */
export class CodeView {
  readonly root: HTMLElement;
  private pre: HTMLElement;
  private lines: HTMLElement[] = [];
  constructor(code: string) {
    this.pre = el("pre");
    this.root = el("div", { class: "code-body" }, this.pre);
    this.set(code);
  }
  set(code: string): void {
    this.lines = renderCode(this.pre, code);
  }
  mark(active: number[] = [], dim: number[] = [], cls = "active"): void {
    this.lines.forEach((l, i) => {
      l.classList.toggle(cls, active.includes(i + 1));
      l.classList.toggle("dim", dim.includes(i + 1));
    });
  }
}

export function panel(title: string, ...children: (Node | string)[]): HTMLElement {
  return el("div", { class: "panel" }, el("div", { class: "panel-title" }, title), ...children);
}

export function term(text = ""): HTMLPreElement {
  const t = el("pre", { class: "terminal" });
  t.textContent = text;
  return t;
}

export function bitsView(bits: string, classify?: (i: number) => string, small = false): HTMLElement {
  const wrap = el("div", { class: small ? "bits small" : "bits" });
  for (let b = 0; b < bits.length; b += 8) {
    const byte = el("div", { class: "byte" });
    for (let i = b; i < Math.min(b + 8, bits.length); i++) {
      const extra = classify ? classify(i) : "";
      byte.appendChild(el("span", { class: `bit ${bits[i] === "1" ? "on" : ""} ${extra}`.trim(), title: `bit ${bits.length - 1 - i}` }, bits[i]));
    }
    wrap.appendChild(byte);
  }
  return wrap;
}

export const hint = (html: string): HTMLElement => el("p", { class: "hint", html });

export function button(label: string, onClick: () => void, cls = "btn ghost sm"): HTMLButtonElement {
  const b = el("button", { class: cls, type: "button" }, label);
  b.addEventListener("click", onClick);
  return b;
}

/** One box of memory with a label under it. */
export const memCell = (value: string, label: string, cls = ""): HTMLElement =>
  el("div", { class: `mem-cell ${cls}`.trim() }, el("span", { class: "v" }, value), el("span", { class: "k" }, label));

/** Back / step / play / scrub controls for a recording of `count` frames. */
export class Player {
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
  /** The frame that is showing. */
  get position(): number {
    return this.k;
  }
  /** autoplay: for demos where a click on "insert" should show what happens right away */
  load(count: number, autoplay = false): void {
    this.count = count;
    this.range.max = String(count - 1);
    this.stopAt(0);
    if (autoplay && count > 1) this.play();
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
