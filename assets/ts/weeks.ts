import type { Week } from "./types.js";

/** GitHub repository that hosts this site (used for "From my notes" links). */
export const REPO_URL = "https://github.com/MaksymSakundiak/CS50";

/**
 * The week registry. To publish a new week:
 *   1. copy templates/week-template → WeekNgit/
 *   2. set its status here to "live" (and the number of exercises).
 */
export const WEEKS: Week[] = [
  {
    n: 1, title: "C", status: "live", exercises: 15,
    topics: ["Compiling", "CLI & Linux", "Types & format codes", "Conditionals", "Loops", "Functions", "Mario", "Overflow & float imprecision"],
  },
  {
    n: 2, title: "Arrays", status: "live", exercises: 15,
    topics: ["Compiling in depth", "Debugging", "Arrays", "Strings", "string.h & ctype.h", "Command-line arguments", "Exit status", "Cryptography"],
  },
  {
    n: 3, title: "Algorithms", status: "live", exercises: 15,
    topics: ["Linear & binary search", "Big O", "Structs", "Selection, bubble & insertion sort", "Recursion", "Merge sort", "Quick, heap & radix sort", "The sorting race"],
  },
  {
    n: 4, title: "Memory", status: "live", exercises: 15,
    topics: ["Pixels & hexadecimal", "Pointers", "Strings as char *", "malloc & free", "Finding memory bugs", "Stack & heap", "File I/O", "Inside a file"],
  },
  {
    n: 5, title: "Data Structures", status: "live", exercises: 15,
    topics: ["Queues & stacks", "Growing arrays", "Linked lists", "Binary search trees", "Balancing trees", "Hash functions", "Hash tables", "Tries"],
  },
  { n: 6, title: "Python", status: "soon", topics: ["Syntax", "Libraries", "Exceptions", "Dictionaries", "Scripts"] },
  { n: 7, title: "SQL", status: "soon", topics: ["Databases", "Queries", "Joins", "Indexes", "SQL injection"] },
  { n: 8, title: "HTML, CSS, JavaScript", status: "soon", topics: ["The internet", "HTTP", "HTML", "CSS", "JavaScript & the DOM"] },
  { n: 9, title: "Flask", status: "soon", topics: ["Web apps", "Routes", "Templates", "Sessions", "Databases"] },
  { n: 10, title: "Cybersecurity", status: "soon", topics: ["Passwords", "Hashing", "Encryption", "Two-factor auth", "Privacy"] },
];

/** Folder name of a week's web pages, e.g. "Week1git". */
export function weekFolder(n: number): string {
  return `Week${n}git`;
}

/** Link to a file inside this repository on GitHub, e.g. repoFile("Week 1/hello/main.c"). */
export function repoFile(path: string): string {
  return `${REPO_URL}/blob/main/${path.split("/").map(encodeURIComponent).join("/")}`;
}
