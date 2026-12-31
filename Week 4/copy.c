#include <ctype.h>
#include <stdio.h>
#include <cs50.h>
#include <string.h>

int main(void)
{
    char *s = get_string("s: ");

    // Trying to copy s into t
    // But t is actually a COPY OF THE ADDRESS stored in s, not a copy of the characters
    char *t = s;

    // So thus we have both s and t pointing to the first char of s.
    t[0] = toupper(t[0]); // or toupper(*t);

    printf("%s\n", s);
    printf("%s\n", t);
    /*
    Output:

    s: mAx
    MAx
    MAx

    We did not touch s, but still the first element of s is also capitalized
    */

    /*
    To fix it, we need to introduce a couple of new functions:

    malloc(short for memory-allocation) - a function that allocates memory
    free - opposite, when we are done with using that memory, we can hand it back to the computer and say to use it for something else

    ...

    (see malloc.c)
    */
}
