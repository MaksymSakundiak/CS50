#include <stdio.h>
#include <cs50.h>
#include <string.h>

typedef enum
{
    TYPE_INT,
    TYPE_FLOAT,
    TYPE_STRING
} Datatype;

void compare(void *i, void *j, Datatype ith, Datatype jth);

int main(void)
{
    int i = 50;
    int j = 50;

    char *s = get_string("s: ");
    char *t = get_string("t: ");

    compare(&i, &j, TYPE_INT, TYPE_INT);
    compare(s, t, TYPE_STRING, TYPE_STRING);

    // It doesn't work for strings:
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
        same = *(int *)i == *(int *)j;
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
