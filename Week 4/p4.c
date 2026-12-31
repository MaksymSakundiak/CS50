#include <stdio.h>

int main(void)
{
    // As pointers are simply numbers(addresses), we can do arithmetic with them
    // and we know that the elements of an array are back to back to back, so we can access them
    // as follows:
    char *s = "Hi!";
    printf("%c\n", *s); // same as: printf("%c\n", s[0]);
    printf("%c\n", *(s + 1)); // same as s[1]
    printf("%c\n", *(s + 2));
    printf("%c\n", *(s + 3)); // the \0, which we can't see. s + 4 would be too far, that memory isn't ours

    // We can also print out a chunk of a string by starting further along, printf goes on from there until the \0:

    printf("%s\n", s);     // Hi!
    printf("%s\n", s + 1); // i!
    printf("%s\n", s + 2); // !
    printf("%s\n", s + 3); // an empty line

    // + 1 means "one element further", not "one byte further". For an int * it moves by 4 bytes, C does this for us.
}
