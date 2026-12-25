import type { Token } from "./types.js";

/** A tiny, dependency-free syntax highlighter for C (enough for CS50 code). */

const KEYWORDS = new Set([
  "if", "else", "while", "for", "do", "return", "break", "continue", "switch", "case",
  "default", "sizeof", "typedef", "struct", "goto", "enum", "union",
]);
const TYPES = new Set([
  "int", "char", "float", "double", "long", "short", "bool", "void", "string", "const",
  "unsigned", "signed", "static", "extern", "size_t", "FILE", "uint8_t", "int32_t", "int64_t", "va_list",
]);
const CONSTS = new Set([
  "true", "false", "NULL", "EOF", "INT_MAX", "INT_MIN", "LONG_MAX", "LONG_MIN", "UINT_MAX",
  "CHAR_MAX", "FLT_MAX", "DBL_MAX", "EXIT_SUCCESS", "EXIT_FAILURE",
]);

const FORMAT_SPEC = /%[-+ #0]*(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:hh|h|ll|l|L|z|j|t)?[diouxXeEfFgGcsp%]/y;

/** Split a string/char literal into plain parts and escape sequences / format specifiers. */
function splitLiteral(lit: string, out: Token[]): void {
  let buf = "";
  let i = 0;
  const flush = () => {
    if (buf) out.push({ type: "str", text: buf });
    buf = "";
  };
  while (i < lit.length) {
    const ch = lit[i];
    if (ch === "\\" && i + 1 < lit.length) {
      flush();
      out.push({ type: "esc", text: lit.slice(i, i + 2) });
      i += 2;
      continue;
    }
    if (ch === "%") {
      FORMAT_SPEC.lastIndex = i;
      const m = FORMAT_SPEC.exec(lit);
      if (m) {
        flush();
        out.push({ type: "esc", text: m[0] });
        i += m[0].length;
        continue;
      }
    }
    buf += ch;
    i++;
  }
  flush();
}

export function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  let lineStart = true;
  const n = src.length;

  const push = (type: Token["type"], text: string) => {
    if (text) out.push({ type, text });
  };

  while (i < n) {
    const ch = src[i];
    const rest = src.slice(i);

    // newlines / whitespace
    if (ch === "\n") {
      push("plain", "\n");
      i++;
      lineStart = true;
      continue;
    }
    if (ch === " " || ch === "\t" || ch === "\r") {
      let j = i;
      while (j < n && (src[j] === " " || src[j] === "\t" || src[j] === "\r")) j++;
      push("plain", src.slice(i, j));
      i = j;
      continue;
    }

    // comments
    if (rest.startsWith("//")) {
      const end = src.indexOf("\n", i);
      const j = end === -1 ? n : end;
      push("com", src.slice(i, j));
      i = j;
      lineStart = false;
      continue;
    }
    if (rest.startsWith("/*")) {
      const end = src.indexOf("*/", i + 2);
      const j = end === -1 ? n : end + 2;
      push("com", src.slice(i, j));
      i = j;
      lineStart = false;
      continue;
    }

    // preprocessor directive at line start
    if (ch === "#" && lineStart) {
      const m = /^#\s*[A-Za-z_]+/.exec(rest);
      if (m) {
        push("pp", m[0]);
        i += m[0].length;
        const hdr = /^(\s*)(<[^>\n]*>)/.exec(src.slice(i));
        if (hdr) {
          push("plain", hdr[1]);
          push("hdr", hdr[2]);
          i += hdr[0].length;
        }
        lineStart = false;
        continue;
      }
    }
    lineStart = false;

    // string and char literals
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && src[j] !== ch && src[j] !== "\n") {
        if (src[j] === "\\") j++;
        j++;
      }
      if (j < n && src[j] === ch) j++;
      splitLiteral(src.slice(i, j), out);
      i = j;
      continue;
    }

    // numbers
    const num = /^(?:0[xX][0-9a-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)[uUlLfF]*/.exec(rest);
    if (num && /[0-9.]/.test(ch) && (ch !== "." || /\d/.test(src[i + 1] ?? ""))) {
      push("num", num[0]);
      i += num[0].length;
      continue;
    }

    // identifiers
    const id = /^[A-Za-z_]\w*/.exec(rest);
    if (id) {
      const word = id[0];
      let type: Token["type"] = "plain";
      if (KEYWORDS.has(word)) type = "kw";
      else if (TYPES.has(word)) type = "type";
      else if (CONSTS.has(word)) type = "const";
      else if (/^\s*\(/.test(src.slice(i + word.length))) type = "fn";
      push(type, word);
      i += word.length;
      continue;
    }

    // operators & punctuation
    const op = /^(?:[-+*/%=!<>&|^~?:]+|[{}()[\];,.])/.exec(rest);
    if (op) {
      push("op", op[0]);
      i += op[0].length;
      continue;
    }

    push("plain", ch);
    i++;
  }
  return out;
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Highlight C source and return one HTML string per line (spans never cross lines). */
export function highlightLines(src: string): string[] {
  const lines: string[] = [""];
  for (const tok of tokenize(src)) {
    const parts = tok.text.split("\n");
    parts.forEach((part, idx) => {
      if (idx > 0) lines.push("");
      if (!part) return;
      const html = escapeHtml(part);
      lines[lines.length - 1] += tok.type === "plain" ? html : `<span class="tok-${tok.type}">${html}</span>`;
    });
  }
  return lines;
}

/** Remove common indentation and surrounding blank lines (for code written inside HTML). */
export function dedent(src: string): string {
  const lines = src.replace(/\t/g, "    ").split("\n");
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indents = lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)![0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(min)).join("\n");
}
