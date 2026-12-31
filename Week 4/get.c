#include <stdio.h>

/*
Using cs50.h

#include <cs50.h>

int main(void)
{
    int i = get_int("i: ");

    printf("%i\n", i);
}


*/

// scanf - reads input from the keyboard into memory

int main(void)
{
    int n;

    printf("Provide a value for n: \n");

    // Store that input value at the address of n(that's why we need the &)
    // scanf returns how many values it could read. Unlike get_int it doesn't ask again if we type in "cat", and then n would still be a garbage value
    if (scanf("%i", &n) != 1)
    {
        printf("Not an integer\n");
        return 1;
    }

    printf("n: %i\n", n);

    // Getting a string

    /*
    My first version, which is WRONG:

    char *s;
    scanf("%s", s);

    There is an issue as we've seen before: we cannot control where s actually points to since we haven't allocated any memory for it
    s contains a garbage value, so scanf would write our input to some random address
    On my Mac the program crashes with every input, even a short one(bus error). On another computer it may even seem to work, which is worse.

    Some of the ways to fix it are to
    1. allocate the memory using malloc:  char *s = malloc(50);
    2. use an array:                      char s[50];
    */

    // But in both cases, we have no idea how big of a string the user wants to type in, so we don't know how much memory
    // we should actually allocate for it, or how long the array of chars should be.
    // So we at least tell scanf when to stop: %49s reads at most 49 chars, + 1 byte for the \0. Without the 49, a longer input would be a buffer overflow.

    // The way cs50.h implements get_string is that they ask for a bit more memory(with realloc) on every new character typed in on the keyboard, so the string can grow as long as needed (works to a reasonable extent, not gonna take in a bazillion long string).

    char s[50];

    printf("s: \n");

    // No & here, since s is an array, so s is already the address of its first char
    // %s stops at the first space: for "hello world" we only get "hello"
    scanf("%49s", s);

    printf("s: %s\n", s);
}
