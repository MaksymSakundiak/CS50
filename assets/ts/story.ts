/* Stories: code + a picture + a note, one step at a time. What the picture looks like is up to the view. */
import { el, segmented } from "./dom.js";
import { CodeView, panel, Player, term } from "./widgets.js";

/** A picture that can show one scene after the other. */
export interface View<Scene> {
  readonly root: HTMLElement;
  /** instant: without any animation, e.g. while measuring */
  set(scene: Scene, instant?: boolean): void;
}

export interface Step {
  /** the line that has just run (0 = none) */
  line: number;
  note: string;
  /** what the terminal shows so far */
  out?: string;
}
export interface StoryOf<Scene> { label: string; code: string; moments: (Scene & Step)[] }

/** A widget that plays one or more stories. */
export function storyDemo<Scene>(stories: StoryOf<Scene>[], makeView: () => View<Scene>): (body: HTMLElement) => void {
  return (body) => {
    let story = stories[0];
    const view = makeView();
    const code = new CodeView(story.code);
    const note = el("div", { class: "explain-box", style: "margin-top:0" });
    const out = term();
    const outPanel = panel("Terminal", out);
    const show = (k: number, instant = false) => {
      const m = story.moments[k];
      view.set(m, instant);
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
        show(k, true);
        tallest[0] = Math.max(tallest[0], view.root.offsetHeight);
        tallest[1] = Math.max(tallest[1], note.offsetHeight);
      });
      view.root.style.minHeight = `${tallest[0]}px`;
      note.style.minHeight = `${tallest[1]}px`;
      show(player.position, true);
    };
    const load = (s: StoryOf<Scene>) => {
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
