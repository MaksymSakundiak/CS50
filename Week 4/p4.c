#include <stdio.h>

int main(void)
{
    // As pointers as simply numbers, thus we can do arithmetic with them
    // and we know that el of an array are back to back to back, so we can access them
    // as follows:
    char *s = "Hi!";
    printf("%c\n", *s); // same as: printf("%c\n", s[0]);
    printf("%c\n", *(s + 1));
    printf("%c\n", *(s + 2));
    printf("%c\n", *(s + 3));

    // We can also print out a chunk of a string as we would when we'd wanted to printout a chunk of an array:

    printf("%s\n", s);
    printf("%s\n", s + 1);
    printf("%s\n", s + 2);
    printf("%s\n", s + 3);
}