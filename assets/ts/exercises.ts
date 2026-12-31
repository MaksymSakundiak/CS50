/*
 * Every week's exercises page: filters for the practice problems and a
 * "pick one for me" button. Quizzes, runnable code and "Mark done"
 * come from the shared site shell.
 *
 * <body data-checks> means the week has tests for its exercises: checks.ts, next to the page.
 */
import "./site.js";
import { $, $$, el, segmented } from "./dom.js";
import { getDone, onProgress } from "./progress.js";
import { mountChecks } from "./check-ui.js";
import type { Checks } from "./check.js";

const WEEK = Number(document.body.dataset.week ?? "1");

function initFilters(): void {
  const box = $("#filters");
  if (!box) return;
  const exercises = $$(".exercise[id]");
  const tagsOf = (ex: HTMLElement) => (ex.dataset.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean);

  let level = "all";
  let status = "all";
  const topics = [...new Set(exercises.flatMap(tagsOf))].sort();
  const topic = el("select", { class: "field", "aria-label": "Filter by topic" }, el("option", { value: "" }, "All topics"), ...topics.map((t) => el("option", { value: t }, t)));
  const count = el("span", { class: "muted", style: "font-size:13px" });
  const pick = el("button", { class: "btn ghost sm", type: "button", title: "Jump to a random unfinished problem" }, "Pick one for me");

  const apply = () => {
    const done = getDone(WEEK);
    let shown = 0;
    for (const ex of exercises) {
      const visible =
        (level === "all" || ex.dataset.level === level) &&
        (!topic.value || tagsOf(ex).includes(topic.value)) &&
        (status === "all" || (status === "todo" ? !done.has(ex.id) : done.has(ex.id)));
      ex.hidden = !visible;
      if (visible) shown++;
    }
    count.textContent = `${shown} of ${exercises.length} shown`;
  };

  pick.addEventListener("click", () => {
    const done = getDone(WEEK);
    const pool = exercises.filter((ex) => !ex.hidden && !done.has(ex.id));
    const choice = (pool.length ? pool : exercises)[Math.floor(Math.random() * (pool.length || exercises.length))];
    choice.hidden = false;
    history.replaceState(null, "", `#${choice.id}`);
    choice.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  topic.addEventListener("change", apply);
  box.append(
    segmented(
      [{ value: "all", label: "all" }, { value: "easy", label: "easy" }, { value: "medium", label: "medium" }, { value: "hard", label: "hard" }],
      level,
      (v) => { level = v; apply(); },
    ),
    topic,
    segmented(
      [{ value: "all", label: "any status" }, { value: "todo", label: "to do" }, { value: "done", label: "done" }],
      status,
      (v) => { status = v; apply(); },
    ),
    pick,
    count,
  );
  onProgress(apply);
  apply();
}

async function initChecks(): Promise<void> {
  if (!document.body.hasAttribute("data-checks")) return;
  try {
    const module = (await import(new URL("checks.js", location.href).href)) as { checks: Checks };
    mountChecks(module.checks, WEEK);
  } catch (err) {
    console.error("The exercise checks couldn't be loaded.", err); // everything else on the page still works
  }
}

initFilters();
void initChecks();
