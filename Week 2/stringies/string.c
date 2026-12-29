#include <stdio.h>
#include <cs50.h>
#include <string.h>

int main(void)
{
    string s = get_string("Input: ");
    printf("Output: ");

    // This is a bad design choice because everytime the loop runs, we'd have to run strlen(s) again and and again and again
    // to compute the same value muultiple times, which is inefficient.

    // for (int i = 0; i < strlen(s); i++)

    // Do this instead:
    // int l = strlen(s);
    // for (int i = 0; i < l; i++)

    // Or even this:
    for (int i = 0, l = strlen(s); i < l; i++)
    // We can initialize more than 1 variable of the same data type using commas ",".
    {
        printf("%c", s[i]);
    }
    printf("\n");
}
