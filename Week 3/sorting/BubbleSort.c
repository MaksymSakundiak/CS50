// Algorithm:
/*

Named "Bubble sort" because it "bubbles" the largest element to the top at a time, sorting from the right to the left (end to beginning).
As opposed to the selection sort where we sorted from the left to the right (beginning to the end)

Compare the current and the next value in the array, if they're out of order
swap the values and move on to the next pair of values and repeat the algorithm. If they're in the desired order,
keep them as is and move on to the next pair (next and next + 1).

Once you went through the whole array repeat the process until on one of the iterations there are no swaps done, which means that the
array is already sorted.

The following algorithm is in the O(n^2) order because, each iteration takes (n - 1) comparisons and we run it (n - 1) times, including some constant work for checking the order and swapping(but we don't care about them because they're lower order terms)
So it is: (n - 1) * (n - 1) = n^2 - 2n + 1 => O(n^2).



Pseudo code:

Version 1:
Repeat n times (or n - 1 times, once n - 1 numbers are in place, the last one has to be as well) [n - 1]
    For i from 0 to n - 2 [n - 1]
        If numbers[i] and numbers[i + 1] are out of order [O(1) - constant work, checking]
            swap them [O(1) - constant work, swapping(assigning)]

AN ENHANCEMENT would include a check on whether any swaps are done(otherwise we would be doomed to repeat the loop (n - 1) times anyway)

Version 2:
Repeat n times
    For i from 0 to n - 2
        If numbers[i] and numbers[i + 1] are out of order
            swap them
    if no swaps are made
        Quit

Version 2's lower bound is now Ω(n) (n - 1, checks) because in the best case scenario, we would have a sorted list, but we would still have to traverse through it at least once to see whether any swaps are necessary

On average though, bubble sort, selection sort and insertion sort all perform in the order of n^2.
*/

#include <stdio.h>
#include <cs50.h>
#include <string.h>

void sort(int numbers[], int length);
void swap(int numbers[], int i, int j);
void print(int numbers[], int length);

int main(void)
{
    int numbers[] = {6, 3, 8, 5, 2, 7, 4, 1};
    int length = sizeof(numbers) / sizeof(numbers[0]);

    printf("Before: ");
    print(numbers, length);

    sort(numbers, length);

    printf("After:  ");
    print(numbers, length);
}

// Bubble sort, version 2: O(n^2), and Ω(n) thanks to the check for swaps
void sort(int numbers[], int length)
{
    // After every pass one more number is in its final place at the end,
    // so each pass can stop one step earlier than the one before it
    for (int last = length - 1; last > 0; last--)
    {
        bool swapped = false;

        for (int i = 0; i < last; i++)
        {
            if (numbers[i] > numbers[i + 1])
            {
                swap(numbers, i, i + 1);
                swapped = true;
            }
        }

        // No swaps in a whole pass: every pair is in order, so the array is sorted
        if (!swapped)
        {
            return;
        }
    }
}

// Swap two elements. Without the temporary variable, one of the two values would be overwritten and lost.
void swap(int numbers[], int i, int j)
{
    int temp = numbers[i];
    numbers[i] = numbers[j];
    numbers[j] = temp;
}

void print(int numbers[], int length)
{
    for (int i = 0; i < length; i++)
    {
        printf("%i ", numbers[i]);
    }
    printf("\n");
}

/*
Output:
Before: 6 3 8 5 2 7 4 1
After:  1 2 3 4 5 6 7 8
*/
