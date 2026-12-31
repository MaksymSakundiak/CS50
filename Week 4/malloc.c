#include <stdio.h>
#include <cs50.h>
#include <string.h>
#include <ctype.h>
#include <stdlib.h>

int main(void)
{
    char *s = get_string("s: ");

    // So this will ask for 4 bytes of memory somewhere in the computer's memory
    // malloc's return value will be the address of the first value thereof
    // char *t = malloc(4);

    // A better way to write it is to actually get the value of how many bytes, we can do it by using strlen

    char *t = malloc(strlen(s) + 1);

    // So how do we actually copy a string?

    // Define strlen(s) to not recompute it on every iteration
    for (int i = 0, g = strlen(s); i <= g; i++)
    {
        t[i] = s[i];
    }

    t[0] = toupper(*t);

    printf("%s\n", s);
    printf("%s\n", t);

    /*
    Output:
    s: max
    max
    Max

    Now s is unchanged and t's first character is altered without bothering s at all
    What we have now are 2 variables(pointers) s and t, but now they point to different memory addresses
    We first allocate memory of 4 bytes for t and it initially just contains some garbage values there, but then we iterate through those blocks of memory
    And reassign them to hold the values identical to s's values(including the null character).

    So now s and t point to different addresses, as opposed to this version:

    char *t = s;

    where t literally is assigned a value of an address of the first element of s, so t and s point to the same bloack in memory


    But there are defined funciton already in (string.h library?) that hepl us copy strings without the for loop,
    But we still HAVE TO MAKE SURE to previouslly ALLOCATE memory for that variable that we are trying to copy into.

    e.g.

    char *m = "Max";
    char *c = malloc(strlen(m) + 1);

    strcpy(c, m); // this does what the for loop would do

    */
}

// (Add visuals to illustrate how memory works onto the website)