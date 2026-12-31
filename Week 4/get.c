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

    // Assign that input value to the address where n points to
    scanf("%i", &n);

    printf("n: %i\n", n);

    // Getting a string

    // But this an issue as we've seen before, right now we cannot control where s actually points to since we haven't allocated any memory to it
    // So for now it points somewhere at the garbage value, but we can't really control it
    // And if we type an input large enough, the program will simply crash, because we have no idea where that s is actually pointing

    // Some of the ways to fix it is to
    // 1. allocate the memory using malloc
    // 2. use char[_n_] instead

    // But in both cases, we have no idea how big of a string the user wants to type in, so we don't know how much memory
    // we should actually allocate for it, or how long should the array of chars be.

    // The way cs50.h implements get_string is that they call malloc on every new character typed in the keyboard to dynamically allocate memory for the string we want to store it in (works to the reasonable extend, not gonna take in bazziolion long string).

    char *s;

    printf("s: \n");

    scanf("%s", s);

    printf("s: %s\n", s);
}
