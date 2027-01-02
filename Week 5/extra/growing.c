// Algorithm:
/*

An array that grows while we add numbers (see list.c). The question is: by how much?

If the array is full, we ask for a larger block and copy everything that's already there:

by 1 each time       1 + 2 + 3 + ... + (n - 1) copies = about n^2 / 2         O(n^2)
by 100 each time     only 1/100 of that, but it's still                      O(n^2)
twice as large       1 + 2 + 4 + 8 + ... copies, that's less than 2n          O(n)

So with doubling, adding one number costs fewer than 2 copies on average: "amortized O(1)". Most of them cost nothing,
and a few are expensive. The price: up to half of the array can be empty.

(realloc sometimes doesn't need to copy, because there's still room behind the block. Here we count the worst case)

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#growing

*/

#include <stdio.h>
#include <stdlib.h>

long long copies(int n, int step);

int main(void)
{
    printf("%10s %18s %16s %12s\n", "n", "by 1", "by 100", "doubling");
    for (int n = 1000; n <= 1000000; n *= 10)
    {
        printf("%10i %18lli %16lli %12lli\n", n, copies(n, 1), copies(n, 100), copies(n, 0));
    }

    // And this is what the doubling looks like in code
    int capacity = 1;
    int size = 0;
    int *numbers = malloc(capacity * sizeof(int));
    if (numbers == NULL)
    {
        return 1;
    }
    for (int i = 0; i < 100; i++)
    {
        if (size == capacity)
        {
            int *tmp = realloc(numbers, 2 * capacity * sizeof(int));
            if (tmp == NULL)
            {
                free(numbers);
                return 1;
            }
            numbers = tmp;
            capacity *= 2;
        }
        numbers[size] = i;
        size++;
    }
    printf("\n%i numbers in an array with room for %i\n", size, capacity);
    free(numbers);
}

// How many numbers are copied until n of them are in the array? (step 0 means: double the size)
long long copies(int n, int step)
{
    long long total = 0;
    int capacity = 1;
    for (int size = 0; size < n; size++)
    {
        if (size == capacity)
        {
            total += size; // everything that's already there has to move
            capacity = step == 0 ? 2 * capacity : capacity + step;
        }
    }
    return total;
}

/*
Output:
         n               by 1           by 100     doubling
      1000             499500             4510         1023
     10000           49995000           495100        16383
    100000         4999950000         49951000       131071
   1000000       499999500000       4999510000      1048575

100 numbers in an array with room for 128
*/
