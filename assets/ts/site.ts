import { el, $, $$ } from "./dom.js";
import { initRunner } from "./runner.js";
import { initQuizzes } from "./quiz.js";
import { getDone, setDone, onProgress } from "./progress.js";

export { el } from "./dom.js";

/* Page shell shared by every page: theme, table of contents, reading bar,
   runnable code, quizzes and exercise progress. Imported by each page script. */

// ───────── widgets ─────────

export type WidgetFactory = (body: HTMLElement, root: HTMLElement) => void;

/** Wrap a [data-widget] element in the standard card and return the body to draw into. */
export function widgetShell(root: HTMLElement, fallbackTitle: string): HTMLElement {
  root.classList.add("widget");
  const title = root.dataset.title ?? fallbackTitle;
  const body = el("div", { class: "widget-body" });
  root.replaceChildren(
    el("div", { class: "widget-head" }, el("div", { class: "widget-title" }, title), el("span", { class: "widget-tag" }, root.dataset.tag ?? "Interactive")),
    body,
  );
  return body;
}

/** Find every <div data-widget="name"> and build it with the matching factory. */
export function mountWidgets(registry: Record<string, { title: string; build: WidgetFactory }>): void {
  $$("[data-widget]").forEach((root) => {
    const entry = registry[root.dataset.widget ?? ""];
    if (!entry) {
      console.warn(`Unknown widget "${root.dataset.widget}"`);
      return;
    }
    const body = widgetShell(root, entry.title);
    try {
      entry.build(body, root);
    } catch (err) {
      console.error(err);
      body.textContent = "This interactive demo failed to load.";
    }
  });
}

// ───────── theme ─────────

function initTheme(): void {
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.dataset.theme ?? (media.matches ? "dark" : "light");
  $$("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = current() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("cs50notes:theme", next);
      } catch {
        /* ignore */
      }
    });
  });
  media.addEventListener("change", () => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("cs50notes:theme");
    } catch {
      /* ignore */
    }
    if (!saved) root.dataset.theme = media.matches ? "dark" : "light";
  });
}

// ───────── menu ─────────

/** On small screens the menu scrolls sideways, so show the link of this page. */
function initMenu(): void {
  const nav = $(".nav");
  const here = nav?.querySelector('[aria-current="page"]');
  if (!nav || !here) return;
  const a = here.getBoundingClientRect();
  const n = nav.getBoundingClientRect();
  nav.scrollLeft += a.left + a.width / 2 - (n.left + n.width / 2);
}

// ───────── reading progress ─────────

function initReadingBar(): void {
  if (!$(".content")) return;
  const bar = el("div", { class: "reading-bar", "aria-hidden": "true" });
  document.body.prepend(bar);
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

// ───────── table of contents ─────────

function initToc(): void {
  const sections = $$(".content section[id]").filter((s) => s.querySelector("h2"));
  if (!sections.length) return;
  const entries = sections.map((s) => {
    const h2 = s.querySelector("h2")!;
    const num = h2.querySelector(".num")?.textContent?.trim() ?? "";
    const title =
      s.dataset.tocTitle ??
      [...h2.childNodes]
        .filter((n) => !(n instanceof HTMLElement && n.classList.contains("num")))
        .map((n) => n.textContent)
        .join("")
        .trim();
    return { id: s.id, num, title };
  });

  const links = new Map<string, HTMLAnchorElement[]>();
  const build = (ol: HTMLElement, withNum: boolean) => {
    for (const e of entries) {
      const a = el("a", { href: `#${e.id}` }, withNum && e.num ? el("span", { class: "n" }, e.num) : null, el("span", {}, e.title));
      ol.appendChild(el("li", {}, a));
      links.set(e.id, [...(links.get(e.id) ?? []), a]);
    }
  };
  const tocList = $(".toc ol");
  if (tocList) build(tocList, true);
  const mobileList = $(".toc-mobile ol");
  if (mobileList) build(mobileList, false);
  $$(".toc-mobile a").forEach((a) => a.addEventListener("click", () => $(".toc-mobile")?.removeAttribute("open")));

  let active = "";
  const setActive = (id: string) => {
    if (id === active) return;
    active = id;
    links.forEach((as, key) => as.forEach((a) => a.classList.toggle("active", key === id)));
    const a = links.get(id)?.[0];
    const toc = $(".toc");
    if (a && toc) {
      const r = a.getBoundingClientRect();
      const t = toc.getBoundingClientRect();
      if (r.top < t.top || r.bottom > t.bottom) a.scrollIntoView({ block: "nearest" });
    }
  };
  const onScroll = () => {
    const y = window.innerHeight * 0.3;
    let cur = entries[0].id;
    for (const s of sections) if (s.getBoundingClientRect().top <= y) cur = s.id;
    setActive(cur);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// ───────── exercise progress ─────────

function weekOfPage(): number {
  return Number(document.body.dataset.week ?? "0");
}

function initExercises(): void {
  const week = weekOfPage();
  if (!week) return;
  const exercises = $$(".exercise[id]");
  exercises.forEach((ex) => {
    const head = ex.querySelector(".exercise-head");
    if (!head) return;
    const btn = el("button", { type: "button", class: "btn ghost sm done-btn", "aria-pressed": "false" }, "Mark done");
    btn.addEventListener("click", () => setDone(week, ex.id, btn.getAttribute("aria-pressed") !== "true"));
    head.appendChild(btn);
  });

  const render = () => {
    const done = getDone(week);
    exercises.forEach((ex) => {
      const isDone = done.has(ex.id);
      ex.classList.toggle("is-done", isDone);
      const btn = ex.querySelector(".done-btn");
      if (btn) {
        btn.setAttribute("aria-pressed", String(isDone));
        btn.textContent = isDone ? "✓ Done" : "Mark done";
      }
    });
    // chips that point at exercises (on the lecture page too)
    $$('a.chip[href*="#e"]').forEach((a) => {
      const [page, id] = a.getAttribute("href")!.split("#");
      const other = /Week(\d+)git\//.exec(page); // an exercise of another week
      a.classList.toggle("done", (other ? getDone(Number(other[1])) : done).has(id));
    });
    $$("[data-progress-summary]").forEach((box) => {
      const total = Number(box.dataset.total ?? exercises.length);
      const count = [...done].filter((id) => /^e\d+$/.test(id)).length;
      const fill = el("i");
      fill.style.width = `${total ? (count / total) * 100 : 0}%`;
      box.replaceChildren(el("span", {}, `${count} of ${total} practice problems done`), el("span", { class: "bar" }, fill));
    });
  };
  onProgress(render);
  render();
}

// ───────── boot ─────────

let booted = false;
export function boot(): void {
  if (booted) return;
  booted = true;
  initTheme();
  initMenu();
  initReadingBar();
  initRunner();
  initQuizzes();
  initToc();
  initExercises();
}

boot();
