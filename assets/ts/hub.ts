import { el, $ } from "./dom.js";
import { WEEKS, weekFolder } from "./weeks.js";
import { getDone, onProgress } from "./progress.js";
import "./site.js";

/** Renders the week cards on the home page from the WEEKS registry. */
function renderWeeks(): void {
  const grid = $("#weeks");
  if (!grid) return;
  grid.replaceChildren(
    ...WEEKS.map((w) => {
      const num = el(
        "div",
        { class: "wk-num" },
        el("span", {}, `WEEK ${String(w.n).padStart(2, "0")}`),
        el("span", {}, w.status === "live" ? "● live" : "soon"),
      );
      const title = el("div", { class: "wk-title" }, w.title);
      const topics = el("div", { class: "wk-topics" }, w.topics.join(" · "));
      if (w.status !== "live") {
        return el("article", { class: "week-card soon" }, num, title, topics, el("div", { class: "wk-progress" }, "Notes coming soon"));
      }
      const total = w.exercises ?? 0;
      const done = [...getDone(w.n)].filter((id) => /^e\d+$/.test(id)).length;
      const fill = el("i");
      fill.style.width = `${total ? (done / total) * 100 : 0}%`;
      const folder = weekFolder(w.n);
      return el(
        "article",
        { class: "week-card live" },
        num,
        title,
        topics,
        total ? el("div", { class: "wk-progress" }, el("span", { class: "bar" }, fill), `${done}/${total} exercises`) : null,
        el(
          "div",
          { class: "wk-links" },
          el("a", { class: "btn sm", href: `${folder}/index.html` }, "Read notes →"),
          el("a", { class: "btn ghost sm", href: `${folder}/exercises.html` }, "Exercises"),
        ),
      );
    }),
  );
}

onProgress(renderWeeks);
renderWeeks();
