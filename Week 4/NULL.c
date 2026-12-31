#include <stdio.h>
#include <cs50.h>
#include <string.h>
#include <stdlib.h>
#include <ctype.h>

// NULL - is a special memory address(0x0) where nothing is supposed to be stored, it is conventionally decided to be 0x0 and it is
// used to signal that something went wrong, so we have to be careful with that: going to that address(*p, p[0]) crashes the program

// Not to be confused with NUL - \0, the char at the end of every string

// In previous programs we did not add as many error checks as we should
// e.g. in get_string's documentation, it says that it will return NULL if something goes wrong, such as an input that is way too large for
// a computer to allocate enough memory for it, so get_string simply returns NULL

// So we need to introduce checking for that

int main(void)
{
    char *s = get_string("s: ");
    if (s == NULL)
    {
        return 1; // just return 1 to signify an error
    }

    // Same is true for malloc
    char *t = malloc(strlen(s) + 1);

    if (t == NULL)
    {
        return 1;
    }

    strcpy(t, s);

    // Similarly here, we want to handle an "empty string", a simple enter from the user
    // (t[0] would be the \0 then, and toupper leaves it alone, so nothing bad would happen, but it is a good habit to check)

    if (strlen(t) > 0)
    {
        t[0] = toupper(*t);
    }

    printf("%s\n", s);
    printf("%s\n", t);

    // Now we need to make sure to "give back"/"free" the memory that t points to to the computer, if we don't do that
    // The computer will still be thinking that this memory is in use even if we don't need it anymore, and the computer
    // will become slower and slower and slower, if we don't return that memory back using free:

    // *
    free(t); // frees the block that t points to, not the variable. After this we can't use t[0] or free(t) again
    // *

    /*
    From Claude:

    One detail about your comment: when a program exits, the operating system takes back all its memory anyway,
    so forgetting free in this small program does no real harm.
    Your "slower and slower" description applies to programs that run for a long time,
    like a browser or a server. If they keep calling malloc without free,
    their memory use keeps growing,
    which is called a memory leak.
    */

    /*
    Code	                    Where it's stored	        Who cleans it up
    int i = 4;	                the stack	                C, automatically, when the function ends
    char *s = "Hi";	            s is on the stack,
                                "Hi" is stored inside
                                the program itself	        nobody needs to: "Hi" exists for as long as the program runs
    char *t = malloc(3);	    t is on the stack,
                                the 3 bytes are on
                                the heap	                you, with free(t)


    */
}
