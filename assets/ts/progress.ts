/** Exercise progress, saved in the browser's localStorage. */

const PREFIX = "cs50notes";
const EVENT = "cs50notes:progress";

function key(week: number): string {
  return `${PREFIX}:w${week}:done`;
}

function read(week: number): Set<string> {
  try {
    const raw = localStorage.getItem(key(week));
    const arr: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

export function getDone(week: number): Set<string> {
  return read(week);
}

export function isDone(week: number, id: string): boolean {
  return read(week).has(id);
}

export function setDone(week: number, id: string, done: boolean): void {
  const set = read(week);
  if (done) set.add(id);
  else set.delete(id);
  try {
    localStorage.setItem(key(week), JSON.stringify([...set]));
  } catch {
    /* storage may be unavailable (private mode): progress just isn't saved */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { week, id, done } }));
}

export function onProgress(cb: () => void): void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", (e) => {
    if (e.key && e.key.startsWith(PREFIX)) cb();
  });
}
