/*
Just like when swapping "the values"(liquids) of two glasses we need a "temporary variable"(another glass)
to temporarily store the value of one variable while we pour the other liquid into its glass.

This allows us to swap values without "mixing them"

*/

#include <stdio.h>

void swap(int x, int y);

int main(void)
{
    int x = 1;
    int y = 2;

    printf("x is: %i\n", x);
    printf("y is: %i\n", y);

    swap(x, y);

    printf("\n");
    printf("x is: %i\n", x);
    printf("y is: %i\n", y);
}

void swap(int x, int y)
{
    int tmp = x;
    x = y;
    y = tmp;
}

// This follows the logic, but doesn't work:

/*
Output:

x is: 1
y is: 2

x is: 1
y is: 2

This program fails due to the issues of SCOPE.
So x and y are SWAPPED in swap func, though they are different variables than the original x and y in main

In C, when we pass in some variables to functions, we literally pass in "copies"/values of those variables, not actually those variables

*/

/*
(Refined, with a picture to click on: https://maksymsakundiak.github.io/CS50/Week4git/#layout)
Now we'll consider abstractly how computer's memory is managed and is changed

When we RUN our program(not when we compile it), the binary code(machine code) gets loaded from the disk and placed "on top" of the memory for that program
below it we have the globals, defined outside of all functions so that every function can access them
below that we have a heap, which grows "downwards", and that heap is the chunk of memory that malloc uses to allocate the memory when we ask it to

We also have a stack at the bottom which grows "upwards", "stacks on top of one another", and the stack is used whenever we create local variables or call functions

    ----------------
    | machine code |
    ----------------
    |   globals    |
    ----------------
    |     heap     |   malloc
    |      |       |
    |      v       |
    |              |
    |      ^       |
    |      |       |
    |    stack     |   main, swap, local variables
    ----------------

Now we will observe what happens to the stack

    1. main runs         2. main calls swap     3. swap is done

                         -----------------      .................
                         | swap: x y tmp |      :   (garbage)   :
    -----------------    -----------------      -----------------
    |   main: x y   |    |   main: x y   |      |   main: x y   |
    -----------------    -----------------      -----------------

So initially we call main and it sort of ends up at the lowest level of the stack and that chunk of memory is used to store say command-line arguments and locally defined variables
if any.

On top of main, we have a chunk of memory allocated to swap(when main calls swap). Any of its args or locals end up there as well
When the execution of swap is done, then the block(FRAME) of memory allocated for swap is now "freed"(automatically, we don't call free). It may still hold those values, now garbage values, but that chunk is
free for the computer to use for something else, it is not occupied by swap.

So the swapped copies are gone together with swap's frame. Without pointers, a function can only hand something back to main through its return value, and swap is void
(printf is not a return value: it sends the text to the terminal right away, it doesn't go through main).
So we have not touched x and y(main's), we simply swapped the values of their COPIES, because we only passed in the values of x and y, not actually x and y, so they remain
unaffected

To fix this, we introduce: PASSING BY REFERENCE:

THUS WE PASS POINTERS
...

(see swapP.c)
*/
