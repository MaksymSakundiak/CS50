import { el } from "./dom.js";

/*
 * Declarative quizzes. Markup:
 *
 *   <div class="quiz" data-answer="1">          ← 0-based index of the correct option
 *     <p class="quiz-q">Question…</p>
 *     <ul class="quiz-options"><li>A</li><li>B</li></ul>
 *     <div class="quiz-explain">Why…</div>
 *   </div>
 *
 * Wrap several in <div class="quiz-set"> to get a running score.
 */

const resets = new WeakMap<HTMLElement, () => void>();

function setupQuiz(q: HTMLElement): void {
  if (q.dataset.ready) return;
  q.dataset.ready = "1";
  const answer = Number(q.dataset.answer ?? "0");
  const list = q.querySelector<HTMLElement>(".quiz-options");
  if (!list) return;
  const items = [...list.children] as HTMLElement[];

  const status = el("span", { class: "status" });
  q.prepend(el("div", { class: "quiz-label" }, el("span", {}, q.dataset.label ?? "Quick check"), status));
  const feedback = el("div", { class: "quiz-feedback", role: "status", "aria-live": "polite" });
  list.after(feedback);

  let attempts = 0;
  let done = false;
  const buttons: HTMLButtonElement[] = [];
  const originals = items.map((li) => [...li.childNodes]);

  items.forEach((li, idx) => {
    const body = el("span", { class: "body" });
    originals[idx].forEach((n) => body.appendChild(n));
    const btn = el("button", { type: "button", class: "quiz-opt" }, el("span", { class: "key" }, String.fromCharCode(65 + idx)), body);
    btn.addEventListener("click", () => choose(idx));
    li.replaceChildren(btn);
    buttons.push(btn);
  });

  function choose(idx: number): void {
    if (done) return;
    attempts++;
    const btn = buttons[idx];
    if (idx === answer) {
      done = true;
      btn.classList.add("correct");
      buttons.forEach((b) => (b.disabled = true));
      q.classList.add("answered");
      feedback.textContent = "";
      feedback.className = "quiz-feedback";
      status.textContent = attempts === 1 ? "✓ Correct" : `✓ Correct after ${attempts} tries`;
      status.className = "status good";
      q.dispatchEvent(new CustomEvent("quiz:answered", { bubbles: true, detail: { firstTry: attempts === 1 } }));
    } else {
      btn.classList.add("wrong");
      btn.disabled = true;
      feedback.textContent = "Not quite. Try another option.";
      feedback.className = "quiz-feedback bad";
    }
  }

  resets.set(q, () => {
    attempts = 0;
    done = false;
    q.classList.remove("answered");
    buttons.forEach((b) => {
      b.disabled = false;
      b.classList.remove("correct", "wrong");
    });
    status.textContent = "";
    status.className = "status";
    feedback.textContent = "";
  });
}

function setupSet(set: HTMLElement): void {
  const quizzes = [...set.querySelectorAll<HTMLElement>(".quiz")];
  const text = el("span", {});
  const fill = el("i");
  const resetBtn = el("button", { type: "button", class: "btn ghost sm" }, "Reset");
  const board = el("div", { class: "quiz-score", role: "status" }, text, el("span", { class: "bar" }, fill), resetBtn);
  set.prepend(board);
  let answered = 0;
  let firstTry = 0;
  const render = () => {
    text.innerHTML = `<b>${answered}</b>/${quizzes.length} answered · <b>${firstTry}</b> correct on the first try`;
    fill.style.width = `${(answered / Math.max(1, quizzes.length)) * 100}%`;
  };
  set.addEventListener("quiz:answered", (e) => {
    answered++;
    if ((e as CustomEvent<{ firstTry: boolean }>).detail.firstTry) firstTry++;
    render();
  });
  resetBtn.addEventListener("click", () => {
    quizzes.forEach((q) => resets.get(q)?.());
    answered = 0;
    firstTry = 0;
    render();
  });
  render();
}

export function initQuizzes(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(".quiz").forEach(setupQuiz);
  root.querySelectorAll<HTMLElement>(".quiz-set").forEach(setupSet);
}
