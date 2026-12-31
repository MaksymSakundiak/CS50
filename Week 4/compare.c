#include <stdio.h>
#include <cs50.h>
#include <string.h>

typedef enum
{
    TYPE_INT,
    TYPE_FLOAT,
    TYPE_STRING
} Datatype;

// void * - an address of "anything". We can pass an address of any type, but C then doesn't know how many bytes to read there
// and what they mean, so we also pass the type and cast the address back before we use it (see cmpstr.c)
void compare(void *i, void *j, Datatype ith, Datatype jth);

int main(void)
{
    int i = 50;
    int j = 50;

    char *s = get_string("s: ");
    char *t = get_string("t: ");

    compare(&i, &j, TYPE_INT, TYPE_INT);
    compare(s, t, TYPE_STRING, TYPE_STRING);

    // It works for strings too, because compare uses strcmp for them.
    // s == t would only compare the 2 addresses, so the same word typed in twice would still be "Different".
}

void compare(void *i, void *j, Datatype ith, Datatype jth)
{
    bool same;
    if (ith != jth)
    {
        same = false;
    }
    else if (ith == TYPE_INT)
    {
        same = *(int *)i == *(int *)j; // (int *)i - treat i as an address of an int, * - go there
    }
    else if (ith == TYPE_FLOAT)
    {
        same = *(float *)i == *(float *)j;
    }
    else if (ith == TYPE_STRING)
    {
        same = strcmp((char *)i, (char *)j) == 0;
    }
    else
    {
        same = false;
    }
    printf("%s\n", same ? "Same" : "Different"); // Check the value of same if true then "Same", if false then "Different".
}
