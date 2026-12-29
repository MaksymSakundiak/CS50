/** Building blocks shared by the interactive widgets of every week. */
import { el } from "./dom.js";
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
