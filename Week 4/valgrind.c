// Another useful program apart from the debugger(debug50 was cs50's thing, this one is more generally used) is
// valgrind

// Valgrind - similarly to a debugger, helps us to find mistakes while the program is running, as opposed to the syntax errors that the compiler finds.
// Here it's about memory: memory leaks(malloc without free), and reading or writing memory that isn't ours

#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    // We are using sizeof(int) instead of simply 3 * 4, because on some systems an int can have a different size than 4 bytes, so just
    // to be safe, we ask for the size of an int. 3 is the # of integers we want to allocate memory to.

    // So we ask for memory of 12 bytes, for 3 integers
    int *p = malloc(3 * sizeof(int));
    if (p == NULL)
    {
        return 1;
    }

    // And we can modify those "blocks" of memory to hold the data we want instead of garbage values

    *p = 1;
    *(p + 1) = 2;
    *(p + 2) = 3;

    /*
    Equivalently we could've typed:

    p[0] = 1;
    p[1] = 2;
    p[2] = 3;

    */

    /*
    Now if we forget the free(p) below, the program still compiles and runs without any complaint, though we never gave that memory back.

    On Linux(and on cs50.dev) valgrind finds it:

    valgrind ./valgrind

    Valgrind isn't directly built-in on Mac, so there we use two other programs:

    1. MEMORY LEAKS: leaks

    clang -g valgrind.c -o valg
    leaks --atExit -- ./valg

    Without free(p) it says(among a lot of other lines):

    1 leak for 32 total leaked bytes.
    ... main ... valgrind.c:16   <- the line with the malloc, thanks to -g

    (32 and not 12 bytes, because macOS rounds the blocks up)
    With free(p): 0 leaks for 0 total leaked bytes.

    2. READING OR WRITING MEMORY THAT ISN'T OURS: AddressSanitizer(ASan)

    clang -g -fsanitize=address valgrind.c -o valg
    ./valg

    It stops the program at the first mistake, for example p[3] = 4; (heap-buffer-overflow), using p after free(p), or calling free(p) twice.
    If there is no such mistake, it prints nothing.

    CAREFUL: on a Mac, ASan does NOT find memory leaks(on Linux it does), so no output doesn't mean no leaks.
    And leaks doesn't work with a program compiled with -fsanitize=address, so compile it again without it.

    lldb ./valg is something else: a debugger, for walking through the program line by line. It doesn't look for leaks.
    */

    free(p);
}
