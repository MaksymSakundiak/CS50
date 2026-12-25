import type { CArg } from "./types.js";

/*
 * Pure number-formatting helpers that mimic how C stores and prints numbers.
 * No DOM access here, so this module can be unit-tested in Node.
 */

// ───────────────────────────── exact decimal values ─────────────────────────────

/**
 * The exact decimal value of a double, every digit, no rounding.
 * Every finite double is m·2^e, and 2^-k = 5^k / 10^k, so the expansion always terminates.
 * Pass Math.fround(x) to get the exact value of a 32-bit float.
 */
export function exactDecimal(x: number): string {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x < 0 ? "-inf" : "inf";
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  const hi = view.getUint32(0);
  const lo = view.getUint32(4);
  const negative = hi >>> 31 === 1;
  const expBits = (hi >>> 20) & 0x7ff;
  const frac = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
  let mant: bigint;
  let exp: number;
  if (expBits === 0) {
    mant = frac;
    exp = -1074;
  } else {
    mant = frac | (1n << 52n);
    exp = expBits - 1075;
  }
  let out: string;
  if (mant === 0n) {
    out = "0";
  } else if (exp >= 0) {
    out = (mant << BigInt(exp)).toString();
  } else {
    const k = -exp;
    let digits = (mant * 5n ** BigInt(k)).toString();
    if (digits.length <= k) digits = "0".repeat(k - digits.length + 1) + digits;
    const intPart = digits.slice(0, digits.length - k);
    const fracPart = digits.slice(digits.length - k).replace(/0+$/, "");
    out = fracPart ? `${intPart}.${fracPart}` : intPart;
  }
  return negative ? `-${out}` : out;
}

/** Round a plain decimal string to `places` decimals the way glibc's printf does (round-half-even on exact ties). */
export function roundDecimal(dec: string, places: number): string {
  const negative = dec.startsWith("-");
  const body = negative ? dec.slice(1) : dec;
  const [intPart, fracRaw = ""] = body.split(".");
  const frac = fracRaw.padEnd(places + 1, "0");
  const kept = frac.slice(0, places);
  const next = Number(frac[places]);
  const tail = frac.slice(places + 1);
  let scaled = BigInt(intPart + kept);
  const lastKept = Number((intPart + kept).slice(-1));
  const roundUp = next > 5 || (next === 5 && (/[1-9]/.test(tail) || lastKept % 2 === 1));
  if (roundUp) scaled += 1n;
  let s = scaled.toString().padStart(places + 1, "0");
  if (places > 0) s = `${s.slice(0, s.length - places)}.${s.slice(s.length - places)}`;
  return negative ? `-${s}` : s;
}

/** Like C's printf("%.Nf", x). */
export function formatFixed(x: number, places = 6): string {
  if (!Number.isFinite(x)) return exactDecimal(x);
  return roundDecimal(exactDecimal(x), places);
}

/** Round an exact decimal to `sig` significant digits → { digits, exp10 } where value ≈ d.ddd × 10^exp10. */
function roundSignificant(dec: string, sig: number): { negative: boolean; digits: string; exp10: number } {
  const negative = dec.startsWith("-");
  const body = negative ? dec.slice(1) : dec;
  const [intPart, frac = ""] = body.split(".");
  const all = intPart + frac;
  const firstNonZero = all.search(/[1-9]/);
  if (firstNonZero === -1) return { negative, digits: "0".repeat(sig), exp10: 0 };
  const exp10 = intPart.length - 1 - firstNonZero;
  const sigDigits = all.slice(firstNonZero);
  const rounded = roundDecimal(`${sigDigits.slice(0, 1)}.${sigDigits.slice(1)}`, sig - 1).replace(".", "");
  if (rounded.length > sig) return { negative, digits: rounded.slice(0, sig), exp10: exp10 + 1 };
  return { negative, digits: rounded, exp10 };
}

/** Like C's printf("%.Ne", x). */
export function formatExp(x: number, places = 6, upper = false): string {
  if (!Number.isFinite(x)) return exactDecimal(x);
  const { negative, digits, exp10 } = roundSignificant(exactDecimal(x), places + 1);
  const mant = places > 0 ? `${digits[0]}.${digits.slice(1)}` : digits[0];
  const e = `${exp10 < 0 ? "-" : "+"}${String(Math.abs(exp10)).padStart(2, "0")}`;
  return `${negative ? "-" : ""}${mant}${upper ? "E" : "e"}${e}`;
}

/** Like C's printf("%.Ng", x). */
export function formatGeneral(x: number, precision = 6, upper = false): string {
  if (!Number.isFinite(x)) return exactDecimal(x);
  const p = precision === 0 ? 1 : precision;
  const { exp10 } = roundSignificant(exactDecimal(x), p);
  let s = p > exp10 && exp10 >= -4 ? formatFixed(x, p - 1 - exp10) : formatExp(x, p - 1, upper);
  // %g strips trailing zeros
  s = s.replace(/(\.\d*?)0+(?=$|[eE])/, "$1").replace(/\.(?=$|[eE])/, "");
  return s;
}

// ───────────────────────────── integers ─────────────────────────────

/** Wrap a mathematical integer into an N-bit C integer (what the hardware actually stores). */
export function wrapInt(value: bigint, bits: number, signed: boolean): bigint {
  return signed ? BigInt.asIntN(bits, value) : BigInt.asUintN(bits, value);
}

/** Two's-complement bit string of an N-bit integer. */
export function intBits(value: bigint, bits: number): string {
  return BigInt.asUintN(bits, value).toString(2).padStart(bits, "0");
}

/** 2147483647 → "2,147,483,647" */
export function groupDigits(s: string): string {
  const negative = s.startsWith("-");
  const body = negative ? s.slice(1) : s;
  const [i, f] = body.split(".");
  const grouped = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (negative ? "-" : "") + grouped + (f !== undefined ? `.${f}` : "");
}

// ───────────────────────────── IEEE-754 bit layout ─────────────────────────────

export interface FloatParts {
  sign: string;
  exponent: string;
  mantissa: string;
  hex: string;
}

export function floatParts(x: number, kind: "float" | "double"): FloatParts {
  const bytes = kind === "float" ? 4 : 8;
  const view = new DataView(new ArrayBuffer(bytes));
  if (kind === "float") view.setFloat32(0, x);
  else view.setFloat64(0, x);
  let bits = "";
  let hex = "";
  for (let i = 0; i < bytes; i++) {
    const b = view.getUint8(i);
    bits += b.toString(2).padStart(8, "0");
    hex += b.toString(16).padStart(2, "0");
  }
  const expLen = kind === "float" ? 8 : 11;
  return { sign: bits[0], exponent: bits.slice(1, 1 + expLen), mantissa: bits.slice(1 + expLen), hex: `0x${hex}` };
}

// ───────────────────────────── escapes & terminal rendering ─────────────────────────────

/** Turn C escape sequences (as typed in source code) into the real characters. */
export function unescapeC(src: string): { text: string; warnings: string[] } {
  const warnings: string[] = [];
  let text = "";
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch !== "\\") {
      text += ch;
      continue;
    }
    const nx = src[++i];
    switch (nx) {
      case "n": text += "\n"; break;
      case "t": text += "\t"; break;
      case "r": text += "\r"; break;
      case "\\": text += "\\"; break;
      case '"': text += '"'; break;
      case "'": text += "'"; break;
      case "?": text += "?"; break;
      case "a": text += "\u0007"; break;
      case "b": text += "\b"; break;
      case "0": text += "\u0000"; break;
      case undefined:
        warnings.push("a lone '\\' at the end of the string");
        break;
      default:
        warnings.push(`unknown escape sequence '\\${nx}'`);
        text += nx;
    }
  }
  return { text, warnings };
}

/**
 * Simulate how a terminal displays text: \n starts a new line, \r returns to column 0
 * (later characters overwrite), \t jumps to the next multiple of 8, \b moves back one.
 * Output stops at \0, just like printf stops at the end of a C string.
 */
export function renderTerminal(text: string): string {
  const lines: string[][] = [[]];
  let col = 0;
  for (const ch of text) {
    const line = lines[lines.length - 1];
    if (ch === "\u0000") break;
    if (ch === "\n") {
      lines.push([]);
      col = 0;
    } else if (ch === "\r") {
      col = 0;
    } else if (ch === "\t") {
      const target = (Math.floor(col / 8) + 1) * 8;
      while (col < target) {
        if (line[col] === undefined) line[col] = " ";
        col++;
      }
    } else if (ch === "\b") {
      col = Math.max(0, col - 1);
    } else if (ch === "\u0007") {
      /* bell: no visible output */
    } else {
      for (let k = line.length; k < col; k++) line[k] = " ";
      line[col] = ch;
      col++;
    }
  }
  return lines.map((l) => l.join("")).join("\n");
}

// ───────────────────────────── a mini printf ─────────────────────────────

const SPEC = /%([-+ 0#]*)(\d+)?(?:\.(\d*))?(hh|h|ll|l|L|z|j|t)?([diouxXcsfFeEgG%])?/y;

function typeName(a: CArg): string {
  switch (a.kind) {
    case "int": return a.long ? "long" : "int";
    case "double": return "double";
    case "char": return "int";
    case "string": return "char *";
  }
}

function pad(body: string, width: number, left: boolean, zero: boolean): string {
  if (body.length >= width) return body;
  if (left) return body.padEnd(width, " ");
  if (zero) {
    const m = /^([-+ ]?)(.*)$/.exec(body)!;
    return m[1] + m[2].padStart(width - m[1].length, "0");
  }
  return body.padStart(width, " ");
}

/**
 * printf(format, args...) where `format` already contains real characters (run unescapeC first).
 * Returns the produced text plus compiler-style warnings for mismatched arguments.
 */
export function cPrintf(format: string, args: CArg[]): { text: string; warnings: string[] } {
  const warnings: string[] = [];
  let out = "";
  let argi = 0;
  let i = 0;
  while (i < format.length) {
    const ch = format[i];
    if (ch !== "%") {
      out += ch;
      i++;
      continue;
    }
    SPEC.lastIndex = i;
    const m = SPEC.exec(format);
    if (!m || !m[5]) {
      warnings.push(`incomplete format specifier '${format.slice(i, i + 3)}'`);
      out += "%";
      i++;
      continue;
    }
    i += m[0].length;
    const [spec, flags, widthS, precS, len, conv] = m;
    if (conv === "%") {
      out += "%";
      continue;
    }
    const left = flags.includes("-");
    const zero = flags.includes("0") && !left;
    const plus = flags.includes("+");
    const space = flags.includes(" ");
    const width = widthS ? Number(widthS) : 0;
    const prec = precS === undefined ? undefined : Number(precS || "0");
    const arg = args[argi++];
    if (!arg) {
      warnings.push(`format '${spec}' expects a matching argument, but there are not enough arguments`);
      out += "??";
      continue;
    }
    const signed = (s: string) => (s.startsWith("-") ? s : plus ? `+${s}` : space ? ` ${s}` : s);
    switch (conv) {
      case "d":
      case "i":
      case "u":
      case "o":
      case "x":
      case "X": {
        const wantLong = len === "l" || len === "ll" || len === "z" || len === "j";
        let v: bigint;
        if (arg.kind === "int") {
          v = arg.value;
          if (arg.long && !wantLong) warnings.push(`format '${spec}' expects argument of type 'int', but argument has type 'long' (use %li)`);
          if (!arg.long && wantLong) warnings.push(`format '${spec}' expects argument of type 'long', but argument has type 'int'`);
        } else if (arg.kind === "char") {
          v = BigInt(arg.value);
        } else {
          warnings.push(`format '${spec}' expects argument of type '${wantLong ? "long" : "int"}', but argument has type '${typeName(arg)}'`);
          out += pad("??", width, left, false);
          continue;
        }
        const bits = wantLong ? 64 : 32;
        let body: string;
        if (conv === "d" || conv === "i") {
          body = BigInt.asIntN(bits, v).toString();
        } else {
          const u = BigInt.asUintN(bits, v);
          body = conv === "u" ? u.toString() : conv === "o" ? u.toString(8) : u.toString(16);
          if (conv === "X") body = body.toUpperCase();
          if (flags.includes("#") && u !== 0n) body = (conv === "o" ? "0" : conv === "x" ? "0x" : conv === "X" ? "0X" : "") + body;
        }
        if (prec !== undefined) {
          const neg = body.startsWith("-");
          const digits = neg ? body.slice(1) : body;
          body = (neg ? "-" : "") + digits.padStart(prec, "0");
        }
        if (conv === "d" || conv === "i") body = signed(body);
        out += pad(body, width, left, zero && prec === undefined);
        break;
      }
      case "c": {
        if (arg.kind === "int" || arg.kind === "char") {
          const code = Number(BigInt.asUintN(8, BigInt(arg.kind === "int" ? arg.value : arg.value)));
          out += pad(String.fromCharCode(code), width, left, false);
        } else {
          warnings.push(`format '${spec}' expects argument of type 'int', but argument has type '${typeName(arg)}'`);
          out += pad("?", width, left, false);
        }
        break;
      }
      case "s": {
        if (arg.kind !== "string") {
          warnings.push(`format '${spec}' expects argument of type 'char *', but argument has type '${typeName(arg)}' (this usually crashes: segmentation fault)`);
          out += pad("??", width, left, false);
          break;
        }
        const s = prec !== undefined ? arg.value.slice(0, prec) : arg.value;
        out += pad(s, width, left, false);
        break;
      }
      default: {
        // f F e E g G
        if (arg.kind !== "double") {
          warnings.push(`format '${spec}' expects argument of type 'double', but argument has type '${typeName(arg)}' (prints garbage)`);
          out += pad("??", width, left, false);
          break;
        }
        const p = prec ?? 6;
        let body: string;
        if (conv === "f" || conv === "F") body = formatFixed(arg.value, p);
        else if (conv === "e" || conv === "E") body = formatExp(arg.value, p, conv === "E");
        else body = formatGeneral(arg.value, p, conv === "G");
        if (conv === "F" || conv === "E" || conv === "G") body = body.toUpperCase();
        out += pad(signed(body), width, left, zero && Number.isFinite(arg.value));
      }
    }
  }
  if (argi < args.length) warnings.push(`too many arguments for format (${args.length - argi} unused)`);
  return { text: out, warnings };
}

/** Parse a comma-separated list of C literals: 42, 3.14, 2.5f, 'c', "text", 5000000000L. */
export function parseCArgs(src: string): { args: CArg[]; error?: string } {
  const parts: string[] = [];
  let cur = "";
  let quote: string | null = null;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      cur += ch;
      if (ch === "\\" && i + 1 < src.length) {
        cur += src[++i];
      } else if (ch === quote) {
        quote = null;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ",") {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim() || parts.length) parts.push(cur);
  const args: CArg[] = [];
  for (const raw of parts) {
    const t = raw.trim();
    if (!t) return { args, error: "empty argument between commas" };
    let m: RegExpExecArray | null;
    if ((m = /^"((?:\\.|[^"\\])*)"$/.exec(t))) {
      args.push({ kind: "string", value: unescapeC(m[1]).text });
    } else if ((m = /^'(\\.|[^'\\])'$/.exec(t))) {
      args.push({ kind: "char", value: unescapeC(m[1]).text.charCodeAt(0) });
    } else if ((m = /^([-+]?\d+)([lL]{0,2})$/.exec(t))) {
      const v = BigInt(m[1]);
      const fitsInt = v >= -2147483648n && v <= 2147483647n;
      args.push({ kind: "int", value: v, long: Boolean(m[2]) || !fitsInt });
    } else if ((m = /^([-+]?(?:\d+\.\d*|\.\d+|\d+)(?:[eE][-+]?\d+)?)([fF]?)$/.exec(t))) {
      const v = Number(m[1]);
      args.push({ kind: "double", value: m[2] ? Math.fround(v) : v });
    } else {
      return { args, error: `can't read argument ${t}. Use literals like 42, 3.14, 'c' or "text"` };
    }
  }
  return { args };
}
