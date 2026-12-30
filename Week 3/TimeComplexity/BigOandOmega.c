#include <stdio.h>
#include <cs50.h>

// Algorithms

// Big O notation: used to descrbe the time complexity(how long/how many steps) are needed to execute a certain algorithm. [e.g. binary search is in O(logn) and linear search is in O(n)]. least upper bound LUB.

// Omega (Ω) notation: used to classify algorithms based on the best case scenario for the algorthm. [e.g. binary and linear search are both Ω(1)]. greatest lower bound GLB.

// Big Theta (𝚯) notation: used to  classify algorithms whose running time happens to have Big O and Omega classes to be the same.

// All of these are a matter of the asymptotic notation and asymptotic simply refer to the behaviour of the # of steps that are approaching a certain number as the input grows but not necessarily crossing that "asymptote", that upper bound.

int main(void)
{
    int numbers[] = {20, 500, 10, 5, 100, 1, 50};

    int n = get_int("What's your number? ");

    for (int i = 0; i < 7; i++)
    {

        if (numbers[i] == n)
        {
            printf("found at index, %i", i);
            return 0; // exit status
        }

        // if (numbers[i] != n)
        // {
        //     continue;
        // }
        // else
        // {
        //     printf("The number is at the index %i\n", i);
        // }
    }
    printf("Not found");
    return 1;

    // Same thing can be done for strings as well, but we cannot use == to compare strings.
    // Instead use strcmp from string.h to compare them.
    // Have to compare each individual character in a string instead, which strcmp does.

    // strcmp(arg1, arg2)
    // -> 0 if they are equal
    // -> + or - num otherwise

    // so check: if (strcmp(strings[i], mystr) == 0) {} // equal case
    // else: else case.
}