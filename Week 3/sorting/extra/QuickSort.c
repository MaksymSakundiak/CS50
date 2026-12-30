// Algorithm:
/*

Pick one element as the "pivot". Move everything smaller than the pivot to its left and everything else to its right
("partitioning"). The pivot is now in its final place! Then do the same with the left part and with the right part.

Merge sort does its work on the way back up (merging), quick sort does it on the way down (partitioning).
There is nothing to merge, so it doesn't need a second array.

Each level of splitting takes about n steps. With good pivots there are about log n levels, with terrible pivots
(always the smallest or the largest element) there are n of them:

O(n^2)          worst case, very rare with a sensible pivot
𝚯(n log n)      on average
Ω(n log n)      best case
Extra memory:   O(log n) on average, for the stack

If the pivot were always the LAST element, an already sorted array would be the worst case. So we take the middle one.

Pseudo code:

If fewer than two elements
    Quit
Choose a pivot
Move everything smaller than the pivot to the left
Put the pivot right after them
Quick sort the part to the left of the pivot
Quick sort the part to the right of the pivot

*/

#include <stdio.h>

void sort(int numbers[], int length);
void quick_sort(int numbers[], int low, int high);
int partition(int numbers[], int low, int high);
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

void sort(int numbers[], int length)
{
    quick_sort(numbers, 0, length - 1);
}

void quick_sort(int numbers[], int low, int high)
{
    if (low >= high)
    {
        return; // base case: zero or one element
    }
    int p = partition(numbers, low, high);
    quick_sort(numbers, low, p - 1);
    quick_sort(numbers, p + 1, high);
}

// Returns the index where the pivot ends up
int partition(int numbers[], int low, int high)
{
    swap(numbers, low + (high - low) / 2, high); // park the pivot (the middle element) at the end
    int pivot = numbers[high];

    int border = low; // everything before the border is smaller than the pivot
    for (int i = low; i < high; i++)
    {
        if (numbers[i] < pivot)
        {
            swap(numbers, i, border);
            border++;
        }
    }
    swap(numbers, border, high); // put the pivot between the two parts
    return border;
}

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
