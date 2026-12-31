#include <stdio.h>
#include <cs50.h>
#include <string.h>

int main(void)
{
    string name = get_string("Name: ");
    int length = strlen(name);

    printf("The length is: %i\n", length);

    // Count the number of characters in a name:

    // int n = 0;
    // while (name[n] != '\0')
    // {
    //     n++;
    // }
    // printf("%i\n", n);
}

// We do not need to reinvent these functions, as for example C already has the
// string.h library with some of the useful functions for strings included there

// strlen - one of the most important ones, it counts the chars without the \0
