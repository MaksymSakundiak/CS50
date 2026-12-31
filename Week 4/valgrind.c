// Another useful program appart from the debugger(degubber was cs50's thing, this is one is more generally acceptable/used) is a
// valgrind

// Valgrind - similarly to debugger, helps us to understand the issues that are present with memory leakage as opposed to the syntactic and compile time parts
// Sample output:

#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    // We are using sizeof(int) instead of simply 3 * 4, because on some of the operating systems int can have a bit different value than 4 bytes, so just
    // to be safe, we get the value of the int. 3 is the # of integers we want to allocate memory to.

    // So we ask for memory of 12 bytes, for 3 integers
    int *p = malloc(3 * sizeof(int));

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
    Now if we compile the following, the output is that it successfully compiled, though we now know that we haven't free that memory

    Now, valgrind isn't directly built-in on Mac, so we're gonna use something similar to it, AddressSanitizer(ASan)

    to run it, we have to type the following:

    clang -g -fsanitize=address valgrind.c -o valg

    This will trigger a summary of errors only if there are memory leaks,
    use the following for full summary:

    lldb ./_program-name_

    e.g.
    clang -g -fsanitizer=address valgrind.c -o valg
    lldb ./valg


    */

    free(p);
}
