# CS50 Notes

My notes and code for Harvard's [CS50x](https://cs50.harvard.edu/x/), plus an interactive study site built from them.

**Live site → https://maksymsakundiak.github.io/CS50/**

| Week | Topic | Notes | Exercises | My code |
|-----:|-------|-------|-----------|---------|
| 1 | C | [Week1git](https://maksymsakundiak.github.io/CS50/Week1git/) | [exercises](https://maksymsakundiak.github.io/CS50/Week1git/exercises.html) | [`Week 1/`](Week%201/) |
| 2 | Arrays | [Week2git](https://maksymsakundiak.github.io/CS50/Week2git/) | [exercises](https://maksymsakundiak.github.io/CS50/Week2git/exercises.html) | [`Week 2/`](Week%202/) |
| 3 | Algorithms | [Week3git](https://maksymsakundiak.github.io/CS50/Week3git/) | [exercises](https://maksymsakundiak.github.io/CS50/Week3git/exercises.html) | [`Week 3/`](Week%203/) |
| 4 | Memory | [Week4git](https://maksymsakundiak.github.io/CS50/Week4git/) | [exercises](https://maksymsakundiak.github.io/CS50/Week4git/exercises.html) | [`Week 4/`](Week%204/) |
| 5 | Data Structures | [Week5git](https://maksymsakundiak.github.io/CS50/Week5git/) | [exercises](https://maksymsakundiak.github.io/CS50/Week5git/exercises.html) | [`Week 5/`](Week%205/) |

Each lecture page has runnable C examples (compiled with clang and `cs50.h` through the free [Compiler Explorer](https://godbolt.org/) API), interactive demos, quick-check quizzes, and links to a practice page with hints, solutions and curated LeetCode / Exercism / HackerRank problems.

On the practice pages, **Check my program** tests your solution: it's compiled once, run with a set of inputs, and compared with what should come out. It also finds endless loops, crashes, reading outside an array and forgotten `free`s. The program is sent to Compiler Explorer to be compiled and run. Your draft is kept in your own browser.

## Repository layout

```
CS50/
├── Week 1/              my lecture notes as commented .c files (one folder per example)
├── Week1git/            the Week 1 web pages
│   ├── index.html       lecture notes
│   ├── exercises.html   practice problems
│   ├── checks.ts        the tests behind "Check my program"
│   └── week1.ts         interactive widgets for the notes
├── Week 2/, Week2git/   the same for Week 2
├── Week 3/, Week3git/   the same for Week 3 (sorts.ts records the algorithms for the demos)
├── Week 4/, Week4git/   the same for Week 4
├── Week 5/, Week5git/   the same for Week 5 (structures.ts records the steps, graph.ts draws nodes and arrows)
├── assets/
│   ├── css/style.css    the shared design system (black & white, light/dark)
│   └── ts/              shared TypeScript: runner, exercise checker, highlighter, quizzes, …
│                        (memory.ts draws stack, heap and pointers, story.ts shows code line by line)
├── templates/week-template/   starting point for a new week
├── index.html           home page (week cards come from assets/ts/weeks.ts)
└── .github/workflows/pages.yml   builds the TypeScript and deploys to GitHub Pages
```

All scripting is TypeScript. `tsc` compiles every `.ts` to a `.js` file next to it. The compiled `.js` files are **not** committed: GitHub Actions builds them on every push to `main` and deploys the site.

## Working on it locally

```bash
npm install      # once: installs TypeScript
npm run dev      # compile, watch for changes, and serve at http://localhost:8000
npm run build    # just compile
```

Compiled C programs (e.g. `Week 1/hello/main`) are ignored by `.gitignore`, so `make` away.

## Adding a new week

1. Take notes in a new folder, e.g. `Week 2/`.
2. Copy `templates/week-template/` to `Week2git/` and rename `weekN.ts` to `week2.ts`. Then update the `<script>` tag, the titles and `data-week="2"`.
3. In `assets/ts/weeks.ts`, set week 2's `status` to `"live"` and `exercises` to the number of practice problems.
4. Describe the tests for its exercises in `checks.ts` (typed input or arguments, and the expected output). The top of `assets/ts/check.ts` lists everything a test can do.
5. `npm run build`, check it at `localhost:8000`, commit, push. The site redeploys automatically.

The comments at the top of the template files list every building block: runnable code, widgets, callouts, quizzes, practice chips and exercises.

## Academic honesty

CS50's [academic honesty policy](https://cs50.harvard.edu/x/honesty/) asks students not to publish solutions to its problem sets. This repository is public, so **pset solutions (Mario, Cash, Credit, …) don't belong here**. Keep them in CS50's own submission system or a private repository. The practice problems on the site are my own and safe to share.

## Credits

Course content © [CS50](https://cs50.harvard.edu/x/) / Harvard University, licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). These are personal study notes, not affiliated with CS50 or Harvard. Code execution by [Compiler Explorer](https://godbolt.org/).
