// Algorithm:
/*

Binary search only works on a SORTED array, but there it is extremely fast.

Look at the middle element. If it's the one we want, we're done. If the number we want is smaller,
it can only be in the left half, if it's larger, only in the right half. Either way half of the
remaining elements are thrown away after a single comparison.

n -> n/2 -> n/4 -> ... -> 1 takes about log2(n) steps, so:

O(log n)   worst case: the number is found at the very last step or isn't there
Ω(1)       best case: it's exactly in the middle

1,000 elements need at most 10 steps, 1,000,000 elements at most 20.

Pseudo code:

If no elements left
    Return not found
If number is numbers[middle]
    Return middle
Else if number < numbers[middle]
    Search the left half
Else
    Search the right half

*/

#include <stdio.h>
#include <cs50.h>

int search(int numbers[], int length, int target);
int search_recursive(int numbers[], int low, int high, int target);

int main(void)
{
    int numbers[] = {1, 5, 10, 20, 50, 100, 500}; // sorted!
    int length = sizeof(numbers) / sizeof(numbers[0]);

    int n = get_int("What's your number? ");

    printf("Iterative: %i\n", search(numbers, length, n));
    printf("Recursive: %i\n", search_recursive(numbers, 0, length - 1, n));
}

// Version 1, with a loop. Returns the index of target, or -1 if it isn't there
int search(int numbers[], int length, int target)
{
    int low = 0;
    int high = length - 1;

    while (low <= high) // <= because one last element (low == high) still has to be checked
    {
        int middle = low + (high - low) / 2; // same as (low + high) / 2, but can't overflow an int

        if (numbers[middle] == target)
        {
            return middle;
        }
        else if (target < numbers[middle])
        {
            high = middle - 1; // the middle was already checked, so leave it out
        }
        else
        {
            low = middle + 1;
        }
    }
    return -1;
}

// Version 2, with recursion: reads almost exactly like the pseudo code
int search_recursive(int numbers[], int low, int high, int target)
{
    if (low > high)
    {
        return -1; // base case: no elements left
    }

    int middle = low + (high - low) / 2;

    if (numbers[middle] == target)
    {
        return middle;
    }
    else if (target < numbers[middle])
    {
        return search_recursive(numbers, low, middle - 1, target);
    }
    else
    {
        return search_recursive(numbers, middle + 1, high, target);
    }
}

/*
Output:
What's your number? 50
Iterative: 4
Recursive: 4
*/
