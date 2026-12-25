#include <cs50.h>
#include <stdio.h>

int main(void)
{
    // Different ways to do the loops:
    /*

    1. (decremental)


    int i = 3; (3 2 1 run)
    while (i > 0)
    {
        printf("meow");
        i--;
    }

    2. (incremental)

    int i = 0; (0 1 2 run)
    while (i < 3)
    {
        printf("meow");
        i++;
    }

    3. (for loop) (can be inc/dec)

    // syntax:
    for (_var_; _cond_; _inc/dec_)
    {
        _what to do_
    }
    // _var_ runs once at the start, _cond_ is checked before every lap,
    // _inc/dec_ runs after every lap

    for (int i = 0; i < 3; i++)
    {
        printf("meow");
    }

    4. (do-while) - the body runs first, the condition is checked at the bottom,
       so it always runs at least once

    int i = 0;
    do
    {
        printf("meow");
        i++;
    }
    while (i < 3);

    */
}
