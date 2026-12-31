/*
 * The C side of the exercise checker.
 *
 * This file is compiled together with the submitted program and starts before its main(). It runs the
 * program once per test case, each time as a new process, and reports what happened. So a whole set of
 * tests needs only one request to Compiler Explorer.
 *
 *   • stdin is replaced by a stream that hands out one "typed" line at a time and writes it to the output
 *     between \x01 and \x02. That way the report shows a real terminal session, and the checker knows
 *     which part of the output is only a prompt. It works for get_int as well as for scanf or fgets.
 *   • \x04 in the output: the program asked for more input than the test types.
 *   • \x05 and a digit: how many files were still open at the end.
 *
 * Report, one line each:  @case number exit-status signal too-slow too-long
 *                         @out  what it printed         @err  what it printed to stderr
 */

export interface HarnessCase {
  stdin: string;
  args: string[];
  /** Number of the function test to call instead of main, or -1. */
  call: number;
  values: number[];
  text: string;
}

/** A C string literal. Everything unusual becomes a 3-digit octal escape. */
export function cString(s: string): string {
  let out = "";
  for (const byte of new TextEncoder().encode(s)) {
    const plain = byte >= 32 && byte < 127 && !'"\\?'.includes(String.fromCharCode(byte));
    out += plain ? String.fromCharCode(byte) : `\\${byte.toString(8).padStart(3, "0")}`;
  }
  return `"${out}"`;
}

/** The harness for one set of tests. `leaks`: also report memory that was never freed. */
export function harness(cases: HarnessCase[], leaks: boolean): string {
  const table = cases
    .map((c) => `  {${cString(c.stdin)}, (char *[]){${[...c.args.map(cString), "NULL"].join(", ")}}, ${c.call}, (int[]){${[...c.values, 0].join(", ")}}, ${cString(c.text)}},`)
    .join("\n");
  return `#define _GNU_SOURCE
#include <fcntl.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

#define LIMIT_MS 1000                      // one test may run this long
#define MOST_OUT ${Math.max(1500, Math.floor(24000 / cases.length))}
#define MOST_ERR 3500

static const struct { const char *typed; char **args; int call; const int *values; const char *text; } tests[] = {
${table}
};
static const int count = sizeof(tests) / sizeof(tests[0]);
static int now = 0;                        // the test this process is running
static const char *typed;                  // what is still to be typed
static unsigned long long files_at_start;

int cs50notes__v(int i) { return tests[now].values[i]; }
const char *cs50notes__text(void) { return tests[now].text; }
__attribute__((weak)) void cs50notes__call(int k) { (void) k; }

// The memory checker: a copy of a pointer left behind on the stack doesn't count as "still in use"
const char *__asan_default_options(void) { return "exitcode=99:detect_leaks=${leaks ? 1 : 0}"; }
const char *__lsan_default_options(void) { return "use_stacks=0:use_registers=0"; }

static ssize_t next_line(void *cookie, char *buffer, size_t size)
{
  (void) cookie;
  size_t n = 0;
  if (*typed == '\\0') { fputc(4, stdout); fflush(stdout); return 0; }
  while (typed[n] != '\\0' && n < size) if (typed[n++] == '\\n') break;
  memcpy(buffer, typed, n);
  typed += n;
  fputc(1, stdout); fwrite(buffer, 1, n, stdout); fputc(2, stdout); fflush(stdout);
  return n;
}

static unsigned long long open_files(void)
{
  unsigned long long set = 0;
  for (int fd = 3; fd < 64; fd++) if (fcntl(fd, F_GETFD) != -1) set |= 1ULL << fd;
  return set;
}

static void at_end(void)
{
  int n = __builtin_popcountll(open_files() & ~files_at_start);
  if (n > 0) { fputc(5, stdout); fputc('0' + (n > 9 ? 9 : n), stdout); }
  fflush(stdout);
}

static void run_test(void)
{
  typed = tests[now].typed;
  setvbuf(stdout, NULL, _IONBF, 0);        // so nothing is lost if the program crashes
  stdin = fopencookie(NULL, "r", (cookie_io_functions_t) {.read = next_line});
  files_at_start = open_files();
  atexit(at_end);
  if (tests[now].call >= 0) { cs50notes__call(tests[now].call); exit(0); }
}

static void report(const char *label, const char *text, int length)
{
  printf("@%s ", label);
  for (int i = 0; i < length; i++)
  {
    unsigned char c = text[i];
    if (c == '\\n') printf("\\\\n");
    else if (c < 32 || c > 126 || c == '\\\\') printf("\\\\x%02x", c);
    else putchar(c);
  }
  putchar('\\n');
}

static long clock_ms(void)
{
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec * 1000 + t.tv_nsec / 1000000;
}

static int start_and_watch(int k)          // returns 1 if the program had to be stopped
{
  static char text[2][MOST_OUT + MOST_ERR];
  const int most[2] = {MOST_OUT, MOST_ERR};
  int length[2] = {0, 0}, ends[2][2], late = 0, big = 0, status = 0, running = 2;
  if (pipe2(ends[0], O_CLOEXEC) != 0 || pipe2(ends[1], O_CLOEXEC) != 0) _exit(3);
  fflush(stdout);
  pid_t child = fork();
  if (child < 0) _exit(4);
  if (child == 0)
  {
    char number[12];
    snprintf(number, sizeof number, "%i", k);
    setenv("CS50NOTES_TEST", number, 1);
    dup2(ends[0][1], 1);
    dup2(ends[1][1], 2);
    execv("/proc/self/exe", tests[k].args);
    _exit(5);
  }
  close(ends[0][1]);
  close(ends[1][1]);
  struct pollfd watch[2] = {{ends[0][0], POLLIN, 0}, {ends[1][0], POLLIN, 0}};
  long deadline = clock_ms() + LIMIT_MS;
  while (running > 0 && !late && !big)
  {
    long left = deadline - clock_ms();
    if (left <= 0) { late = 1; break; }
    if (poll(watch, 2, left) <= 0) continue;
    for (int s = 0; s < 2; s++)
    {
      if (watch[s].fd < 0 || watch[s].revents == 0) continue;
      char chunk[4096];
      int got = read(watch[s].fd, chunk, sizeof chunk);
      if (got <= 0) { watch[s].fd = -1; running--; continue; }
      // It has run out of input: it won't get far now, so don't wait the whole second
      if (s == 0 && memchr(chunk, 4, got) != NULL && deadline > clock_ms() + 300) deadline = clock_ms() + 300;
      int room = most[s] - length[s];
      if (got > room) { if (s == 0) big = 1; got = room; }
      memcpy(text[s] + length[s], chunk, got);
      length[s] += got;
    }
  }
  if (late || big) kill(child, SIGKILL);
  waitpid(child, &status, 0);
  close(ends[0][0]);
  close(ends[1][0]);
  printf("@case %i %i %i %i %i\\n", k, WIFEXITED(status) ? WEXITSTATUS(status) : -1, WIFSIGNALED(status) ? WTERMSIG(status) : 0, late, big);
  report("out", text[0], length[0]);
  if (length[1] > 0) report("err", text[1], length[1]);
  fflush(stdout);
  return late;
}

__attribute__((constructor)) static void begin(void)
{
  const char *number = getenv("CS50NOTES_TEST");
  if (number != NULL) { now = atoi(number); run_test(); return; }
  int stopped = 0;
  for (int k = 0; k < count && stopped < 2; k++) stopped += start_and_watch(k);
  _exit(0);
}
`;
}
