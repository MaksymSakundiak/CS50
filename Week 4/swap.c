/*
Just like when swapping "the values"(liquids) of two glasses we a "temporary variable"(another glass)
to tempotarily store the value of the other variable while we pour the liquid into the temporary glass.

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
So x and y are SWAPPED in swap func, though they are different than original x and y

In C, when we pass in some variables to functions, we literally pass in "copies"/values of those variables, not actually those variables

*/

/*
(TODO for website: refine this description, + picture)
Now we'll consider abstractly how computer's memory is managed and is changed

When we compile our program the binary code gets placed "on top" of the RAM's block allocated for that program
below it we have the globals defined globally so that they can be accessed outside somewhere else as well
below that we have a heap, which grows "downwards" and that heap is the chunk of memory that malloc uses to allocate the memory when we ask it to

We also have a stack which grows "upwards" "stacks on top of one another", and stack is used whenever we want to create local variables or call functions


Now we will observe what happens to the stack


So initially we call main and it sort of ends up at the lowest level of the stack and that chunk of memory is used to store say command-line arguments and locally defined variables
if any.

On top of main, we have a chunk of memory allocated to swap(when main calls swap). Any of it's args or locals end up there as well
When the execution of swap is done, then the block(FRAME) of memory allocated for swap is now "freed" it may still hold those values or some other garbage values, but that chunk is now free for the computer
to use for something else, it is not occupied by swap.

So now that the that frame of memory that was allocated for swap is freed, it's output(simply printf's are passed to main, which in turn gets displayed in the terminal).
Though we have not touched x and y(main's) we simply swapped the values of their COPIES, becuase we only passed in the values of x and y, not actually x and y, so they remain
unaffected

To fix this, we introduce: PASSING BY REFERENCE:

THUS WE PASS POINTERS
...

(see swapP.c)
*/