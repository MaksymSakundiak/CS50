#include <cs50.h>
#include <stdio.h>

int main(void)
{

    int x = get_int("What's x? ");
    int y = get_int("What's y? ");

    if (x < y)
    {
        printf("x is less than y\n");
    }
    else if (x > y)
    {
        printf("x is greater than y\n");
    }
    else
    {
        printf("They're equal\n");
    }
}

/*
Doing this instead:

if (x < y) {
...
}

if (x > y) {
...
}

if (x == y) {
...
}

Is bad design, because it will execute ALL the if expressions
thus even if it is not needed (the answer is already known), it will still run every comparison.

With if / else if / else the branches are mutually exclusive: C stops at the first true condition,
and the final else needs no condition at all (if x is not less and not greater, it MUST be equal).

*/
