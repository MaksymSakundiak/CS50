#include <stdio.h>
#include <cs50.h>
#include <string.h>

int main(void)
{
    string names[] = {"Peter", "Damien", "Alex"};
    string numbers[] = {
        "+1-356-356-7890",
        "+1-742-534-8946",
        "+1-246-846-2467",
    };

    // This is a poor design choice.
    // We assumed that the indices of the names and numbers arrays match, a name and its number are only related by the index
    // But now we are responsible for making sure that both arrays are actually in the correct order and of the same size constantly.

    // So we introduce DATA STRUCTURES (see DataStructures/datas.c)

    // Not strlen(names): strlen counts the chars of ONE string, but names is an array of strings
    // total # of bytes / # of bytes per element = # of elements
    int length = sizeof(names) / sizeof(names[0]);

    string name = get_string("What is the name? ");
    for (int i = 0; i < length; i++)
    {
        if (strcmp(names[i], name) == 0)
        {
            printf("The phone number is: %s\n", numbers[i]);
            return 0;
        }
    }
    printf("Not found\n");
    return 1;
}
