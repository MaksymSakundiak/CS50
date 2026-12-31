#include <stdio.h>
#include <cs50.h>
#include <string.h>

void draw(int n);

int main(void)
{
    // On this large of an input, we have a new caveat introduced though, such as:
    /*
       -> clang -o rec recursion.c -lcs50
       -> ./rec
       -> zsh: segmentation fault  ./rec

       Which involves an issue with memory management, since every time we call draw recursively our stack grows larger and larger,
       until there is no room left for it: a stack overflow (see Week 4/swapP.c). On my Mac that happens after about 260,000 calls.

       draw(4) works fine.
    */
    draw(1000000);
}

/*
We would like to implement the same idea, but using recursion, that is we want to represent the problem of producing draw(n) in terms of draw(n - 1)

So when we want to draw say draw(4):

#
##
###
####

It is the same as drawing a pyramid of height 3...

#
##
###

And then we also need to print the last row to truly represent the result of draw(4), so draw(4) = draw(3) + print the last row.

*/

void draw(int n)
{
    if (n <= 0) // Handle negatives just in case
    {
        return; // base case, do nothing, just return, get out of the function
                // Otherwise we would enter the infinite recursion.
    }
    else
    {
        draw(n - 1);
        for (int i = 0; i < n; i++)
        {
            printf("#");
        }
        printf("\n");
    }
}

/*
Output of draw(4):
#
##
###
####
*/
