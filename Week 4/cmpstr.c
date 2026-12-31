#include <stdio.h>
#include <cs50.h>
#include <string.h>

int main(void)
{
    int number = 5;
    void *i = &number;

    // int m = *i;              // error: C doesn't know what to read (how many bytes? an int? a char?)
    printf("%i\n", *(int *)i); // works: "treat this --> as the address of an int"

    string s = get_string("s: ");
    string t = get_string("t: ");

    // If we use == on strings, we'd simply compare the addresses of s and t which are 2 different values
    // Thus, strcmp is designed in a way that it loops through the array of chars of both strings and compares each one individually
    // A string is simply an ARRAY of chars in memory, and the variable s is a pointer to the first char. The datatype string is just another name for char *.
    if (s == t)
    {
        printf("==:     Same\n");
    }
    else
    {
        printf("==:     Different\n"); // always, even if we type the same word twice
    }

    // This is the right way:
    if (strcmp(s, t) == 0)
    {
        printf("strcmp: Same\n");
    }
    else
    {
        printf("strcmp: Different\n");
    }
}
