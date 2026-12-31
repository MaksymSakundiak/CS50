#include <stdio.h>
int main(void)
{
    int score1 = 72;
    int score2 = 73;
    int score3 = 33;

    printf("average: %f\n", (score1 + score2 + score3) / (float)3);

    // printf("average: %i\n", (score1 + score2 + score3) / 3)
    // output: 59
    // this program will print 59, but we would like to see the full average, such as 59.3333... instead, so we have a couple of ways to fix it
    /*
    1. convert a score into a float (one is enough)
    2. write 3 as 3.0 (it will now force/promote the result to floating points)
    3. Cast 3 to be a float, write (float) 3 instead of simply 3, which would've been interpreted as an integer.
    output: average: 59.333332
    */

    /*
    There's a better way of storing this kind of data rather than creating tons of variables

    ARRAY - is a chunk of contiguous memory, back to back. If you want to store 3 things you ask the computer for a chunk of memory with room for 3 things,
    for 30 ask for 30...

    // SYNTAX:

    _type_ _name_[_#_];

    e.g.

    int scores[3]; 3 - # of integers we want to put inside this chunk of memory

    */
}
