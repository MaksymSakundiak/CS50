#include <stdio.h>
#include <cs50.h>

int main(void)
{

    int number = 5;
    void *i = &number;

    *i;        // error: C doesn't know what to read
    *(int *)i; // works: "treat this --> as the address of an int"

    string s = get_string("s: ");
    string t = get_string("t: ");

    // If we use == on strings, we'd simply compare the addersses of s and t which are 2 different values
    // Thus, strcmp is designed in way that loops thourgh the array of chars of both strings and compares each one individually
    // A string is simply an ARRAY, we can define it to be a datatype, but fundamentally it is simply an array of chars, a pointer to the first char.
    if (s == t)
    {
        printf("Same");
    }
    else
    {
        printf("Different");
    }
}