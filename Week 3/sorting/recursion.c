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

       Which involves an issue with memory managment, since everytime we call draw recursive our stack grows larger and larger.
       Will be talked about later/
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

It is the same as drawing 3 bricks and...

#
##
###

We also need to print the last column to truly represent the result of draw(4), so draw(4) = draw(3) + print the last column.

*/

void draw(int n)
{
    if (n <= 0) // Handle negatives just in case
    {
        return; // base case, do nothing, just return, get out of the loop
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
Output:
#
##
###
####
*/
