/*
 * Tests for the Week 5 exercises (Data Structures). They run when you press "Check my program" on exercises.html.
 * How to describe a test: see the top of assets/ts/check.ts.
 */
import { type Case, type Checks } from "../assets/ts/check.js";

/** E2: one text. */
const brackets = (name: string, stdin: string, balanced: boolean, show?: string): Case => ({ name, stdin, show, expect: balanced ? "Balanced" : "Not balanced" });

export const checks: Checks = {
  // Stack of plates
  e1: {
    cases: [
      { stdin: "10\n20\n30\n40", expect: "No room for 40\n30 20 10" },
      { name: "two equal plates", stdin: "7\n7\n9\n1", expect: "No room for 1\n9 7 7" },
      { name: "an empty stack", show: "pop()", call: 'stack s = {.plates = {5, 6, 7}, .size = 0}; say("%i", pop(&s));', expect: "-1" },
      {
        name: "what push returns",
        show: "push(1) push(2) push(3) push(4)",
        call: 'stack s = {.size = 0}; for (int i = 1; i <= 4; i++) say("%s ", push(&s, i) ? "true" : "false");',
        expect: "true true true false",
      },
      {
        name: "a full stack doesn't change",
        show: "push(1) push(2) push(3) push(4) push(5), then pop()",
        call: 'stack s = {.size = 0}; for (int i = 1; i <= 5; i++) push(&s, i); for (int i = 0; i < 4; i++) say("%i ", pop(&s));',
        expect: "3 2 1 -1",
      },
      {
        name: "up and down",
        show: "push(1) push(2) pop() push(3) pop() pop() push(4) pop()",
        call: 'stack s = {.size = 0}; push(&s, 1); push(&s, 2); say("%i ", pop(&s)); push(&s, 3); say("%i ", pop(&s)); say("%i ", pop(&s)); push(&s, 4); say("%i", pop(&s));',
        expect: "2 3 1 4",
      },
    ],
    functions: ["bool push(stack *s, int plate)", "int pop(stack *s)"],
    tools: "address",
  },
  // Balanced brackets
  e2: {
    cases: [
      brackets("", "{[a + b] * (c - d)}", true),
      brackets("one is never closed", "((1 + 2) * 3", false),
      brackets("one was never opened", "1 + 2) * 3", false),
      brackets("the wrong partner", "(a]", false),
      brackets("crossed", "([)]", false),
      brackets("as many as needed, but the wrong way round", ")(", false),
      brackets("next to each other and inside each other", "[]{}(){[()()]}", true),
      brackets("no brackets at all", "hello", true),
      brackets("nothing typed", "", true),
      brackets("300 brackets inside each other", `${"(".repeat(300)}${")".repeat(300)}`, true, "((( … )))"),
    ],
    tools: "address",
  },
};
