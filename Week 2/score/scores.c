#include <stdio.h>
int main(void)
{
    int score1 = 72;
    int score2 = 73;
    int score3 = 33;

    printf("average: %f\n", (score1 + score2 + score3) / (float)3);

    // printf("average: %i\n", (score1 + score2 + score3) / 3)
    // output: 59
    // this program will return 59, but we would like to see the full grade, such as 59.3333... instead, so we have a couple of ways to fix it
    /*
    1. convert every score into a float
    2. write 3 as 3.0 (it will now force/promote the result to floating points)
    3. Cast 3 to be a float, write (float) 3 instead of simlpy 3, which would've been interpreted as an integer.
    output: average: 59.333332
    */

    /*
    There's a better way of storing this kind of data rather than creating a tons of variables

    ARRAYS - is a chunk of contiguous memory, back to back. Where if you want to store 3 things you ask computer for the chunk of memory with 3 things
    for 30 ask for 30...

    // SYNTAX:

    _type_ _name_[_#_];

    e.g.

    int scores[3]; 3 - # of integers we want to put inside this chunk of memory

    */
}
