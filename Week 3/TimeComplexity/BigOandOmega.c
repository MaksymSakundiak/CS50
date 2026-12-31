#include <stdio.h>
#include <cs50.h>

// Algorithms

// Big O notation: used to describe the time complexity(how many steps are needed to execute a certain algorithm), usually for the worst case. [e.g. binary search is in O(logn) and linear search is in O(n)]. It is an upper bound, and we always look for the lowest one we can show(binary search is in O(n) too, but O(logn) says more).

// Omega (Ω) notation: used to classify algorithms based on the best case scenario for the algorithm. [e.g. binary and linear search are both Ω(1)]. It is a lower bound, and we look for the highest one.

// Big Theta (𝚯) notation: used to classify algorithms whose Big O and Omega happen to be the same. [e.g. selection sort is in O(n^2) and Ω(n^2), so it is in 𝚯(n^2)].

// All of these are asymptotic notations, and asymptotic simply refers to how the # of steps grows as the input gets very large. That's why constant factors and lower order terms don't matter:
// n^2/2 - n/2 steps are in O(n^2), since for a large n the n^2 decides how fast it grows.

int main(void)
{
    int numbers[] = {20, 500, 10, 5, 100, 1, 50};

    int n = get_int("What's your number? ");

    for (int i = 0; i < 7; i++)
    {

        if (numbers[i] == n)
        {
            printf("Found at index %i\n", i);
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
    printf("Not found\n");
    return 1;

    // Same thing can be done for strings as well, but we cannot use == to compare strings.
    // Instead use strcmp from string.h to compare them.
    // Have to compare each individual character in a string instead, which strcmp does (== would only compare the addresses, see Week 4/cmpstr.c).

    // strcmp(arg1, arg2)
    // -> 0 if they are equal
    // -> + or - num otherwise (which of the two comes first in ASCII order)

    // so check: if (strcmp(strings[i], mystr) == 0) {} // equal case
    // else: else case.
}
