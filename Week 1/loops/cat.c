#include <cs50.h>
#include <stdio.h>

int main(void)
{
    // Bad way (copy-paste: to change the count you'd have to edit code in many places)
    /*


    printf("meow");
    printf("meow");
    printf("meow");

        */

    // Better way:

    /*

    int i = 3;
    while (i > 0)
    {
        printf("meow\n");
        i--;
    }
    */

    // Another way:

    /*

    int i = 0;

    while (i < 3)
    {
        printf("meow\n");
        i++;
    }

    */

    // Another way (but better to start at 0 for inc
    // and for dec count down to, not including the number itself):

    /*

    int i = 1;

    while (i < 4)
    {
        printf("meow\n");
        i++;
    }

    */

    // The best way:

    // for (int i = 0; i < 3; i++)
    // {
    //     printf("meow\n");
    // }

    // New syntax:

    /*
    continue - skip the rest of this lap and jump back to the loop's condition (the next iteration).
    break    - exit the loop immediately.


    */
    // Check for non-negative inputs
    int n;
    while (true)
    {
        n = get_int("What's n? ");
        // Version 1:

        // if (n < 0)
        // {
        //     continue;
        // }
        // else
        // {
        //     break;
        // }

        // Version 2: (same logic)

        if (n >= 0)
        {
            break;
        }
    }

    // A variable only exists inside the { } where it was declared (its "scope").
    // If n were declared inside the while loop, it wouldn't exist down here.
    // Now that we declare it outside the loop (in main's scope - local to main, not global),
    // and reassign the value instead of declaring it inside the loop,
    // it is within the scope of this for loop too.
    for (int i = 0; i < n; i++)
    {
        printf("meow\n");
    }

    // DO WHILE Loop:

    do
    {
        n = get_int("What's n? ");
    }
    while (n < 0);

    // the difference is when the condition is checked:
    // here it is checked at the bottom.
    // So there is at LEAST 1 execution of the do block
    // (perfect for "ask until the input is valid")
}

// Beware of infinite loops (the condition must eventually become false)
// while (true) will run forever, because true is true no matter what - unless you break out
// Stuck in one? Press Ctrl + C in the terminal.
