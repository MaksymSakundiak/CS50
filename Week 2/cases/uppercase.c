#include <stdio.h>
#include <cs50.h>
#include <ctype.h>
#include <string.h>

void upperc(string inp);
void upperc2(string inp, int length);

// Functions:
/*
islower(); ret boolean, asks whether the char is lower cased
toupper(); ret cahr, if lower then upper cased char, if upper -> unchanged

*/

int main(void)
{
    string s = get_string("Before: ");
    printf("After: ");
    upperc(s);
    printf("After2: ");
    upperc2(s, strlen(s));

    // Similarly to the string functions such as strlen available in the string.h library we have
    // ctype.h library to not write these functions of conversions over and over again.
}

void upperc(string inp)
{
    // Change the input from lower case to upper case
    for (int i = 0, n = strlen(inp); i < n; i++)
    {
        // Lower case means ASCII value in between 'a' and 'z'
        // if (s[i] >= 'a' && s[i] <= 'z')

        // Using ctype.h
        if (islower(inp[i]))
        {
            printf("%c", toupper(inp[i])); // old: s[i] - 32)
        }
        // Not lower case (upper case)
        else
        {
            printf("%c", inp[i]);
        }
    }
    printf("\n");
}

// Simpler version using functions from ctype.h
// Much more concise

void upperc2(string inp, int length)
{
    for (int i = 0; i < length; i++)
    {
        printf("%c", toupper(inp[i]));
    }
}

// When using libraries like string.h and ctype.h we do not need to incldue them in the command prompt when we want to compile the program
// Since cs50.h is a custom/nonstandard library, it needs to be included as -lcs50 when compiling a program.
