/*
 * Week N: interactive widgets for the lecture page.
 *
 * HOW TO USE THIS TEMPLATE
 *   1. Copy the whole templates/week-template folder to the repo root as WeekNgit/
 *      (e.g. Week2git/) and rename this file to week2.ts.
 *   2. In index.html, change <script type="module" src="weekN.js"> to week2.js.
 *   3. Run `npm run build`: TypeScript compiles week2.ts → week2.js next to it.
 *   4. Mark the week "live" in assets/ts/weeks.ts.
 *
 * A widget is any element <div data-widget="name"></div> in the HTML.
 * Register a builder for each name below; it receives the widget's body element.
 * (This file is excluded from the build while it lives in templates/.)
 */
import { mountWidgets } from "../assets/ts/site.js";
import { el } from "../assets/ts/dom.js";

function counterDemo(body: HTMLElement): void {
  let count = 0;
  const value = el("div", { class: "big-num" }, "0");
  const button = el("button", { class: "btn", type: "button" }, "count++");
  button.addEventListener("click", () => {
    count++;
    value.textContent = String(count);
  });
  body.append(el("p", { class: "hint" }, "An example widget. Replace it with your own."), value, el("div", { class: "controls", style: "margin-top:12px" }, button));
}

mountWidgets({
  counter: { title: "Example widget", build: counterDemo },
});
