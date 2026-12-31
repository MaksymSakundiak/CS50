#include <stdio.h>
#include <cs50.h>
#include <string.h>
#include <ctype.h>
#include <stdlib.h>

int main(void)
{
    char *s = get_string("s: ");

    // This will ask for 4 bytes of memory somewhere in the computer's memory(on the heap)
    // malloc's return value will be the address of the first byte thereof
    // char *t = malloc(4);

    // A better way to write it is to actually compute how many bytes we need, we can do it by using strlen, + 1 for the \0

    char *t = malloc(strlen(s) + 1);

    // So how do we actually copy a string?

    // Store strlen(s) in g to not recompute it on every iteration
    // <= and not <, so that the \0 at the end gets copied as well
    for (int i = 0, g = strlen(s); i <= g; i++)
    {
        t[i] = s[i];
    }

    t[0] = toupper(*t);

    printf("%s\n", s);
    printf("%s\n", t);

    // Give the memory back once we are done with it. Only t, since only t came from our malloc
    // (cs50's library frees the strings from get_string by itself)
    free(t);

    // Still missing: checking whether malloc and get_string returned NULL (see NULL.c)

    /*
    Output:
    s: max
    max
    Max

    Now s is unchanged and t's first character is altered without bothering s at all.
    What we have now are 2 variables(pointers) s and t, but now they point to different memory addresses
    We first allocate memory of 4 bytes for t and it initially just contains some garbage values there, but then we iterate through those blocks of memory
    And reassign them to hold the values identical to s's values(including the null character).

    So now s and t point to different addresses, as opposed to this version:

    char *t = s;

    where t literally is assigned a value of an address of the first element of s, so t and s point to the same block in memory


    But there is already a function in the string.h library, strcpy, that helps us copy strings without the for loop,
    But we still HAVE TO MAKE SURE to previously ALLOCATE memory for that variable that we are trying to copy into.

    e.g.

    char *m = "Max";
    char *c = malloc(strlen(m) + 1);

    strcpy(c, m); // this does what the for loop would do (including the \0)
    free(c);

    */
}

// Visuals that illustrate how this works in memory: https://maksymsakundiak.github.io/CS50/Week4git/#copying
