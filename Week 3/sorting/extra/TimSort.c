// Algorithm:
/*

The one that's used in real life: Tim Peters wrote it for Python in 2002, and Java sorts its objects with it as well.

It combines two algorithms from this week. Merge sort is great for large arrays but wasteful for tiny ones.
Insertion sort is terrible for large arrays but unbeatable for tiny or almost sorted ones. So:

1. Cut the array into blocks ("runs") of 32 and sort each with insertion sort.
2. Merge neighbouring runs, like merge sort does, until one is left.
3. If two neighbouring runs are already in order, skip the merge.

O(n log n)      worst case
Ω(n)            best case: an already sorted array only gets checked
Extra memory:   O(n)
Stable:         equal elements keep their order

This is a simplified version. The real one also looks for parts that are already sorted (or reversed) and makes use of them.

*/

#include <stdio.h>

// Length of the blocks that insertion sort takes care of
const int RUN = 32;

void sort(int numbers[], int length);
void insertion_sort(int numbers[], int left, int right);
void merge(int numbers[], int helper[], int left, int middle, int right);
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
    if (length < 2)
    {
        return;
    }

    // Step 1: sort every block of RUN elements
    for (int left = 0; left < length; left += RUN)
    {
        int right = left + RUN - 1;
        if (right > length - 1)
        {
            right = length - 1;
        }
        insertion_sort(numbers, left, right);
    }

    // Step 2: merge blocks of 32 into 64, then into 128, ...
    int helper[length];
    for (int size = RUN; size < length; size *= 2)
    {
        for (int left = 0; left + size < length; left += 2 * size)
        {
            int middle = left + size - 1;
            int right = middle + size;
            if (right > length - 1)
            {
                right = length - 1;
            }

            // Step 3: nothing to do if the two blocks are already in order
            if (numbers[middle] > numbers[middle + 1])
            {
                merge(numbers, helper, left, middle, right);
            }
        }
    }
}

void insertion_sort(int numbers[], int left, int right)
{
    for (int i = left + 1; i <= right; i++)
    {
        int value = numbers[i];
        int j = i;
        while (j > left && numbers[j - 1] > value)
        {
            numbers[j] = numbers[j - 1];
            j--;
        }
        numbers[j] = value;
    }
}

// Merge the sorted parts [left..middle] and [middle + 1..right]
void merge(int numbers[], int helper[], int left, int middle, int right)
{
    int a = left;
    int b = middle + 1;
    for (int k = left; k <= right; k++)
    {
        if (b > right || (a <= middle && numbers[a] <= numbers[b]))
        {
            helper[k] = numbers[a];
            a++;
        }
        else
        {
            helper[k] = numbers[b];
            b++;
        }
    }
    for (int k = left; k <= right; k++)
    {
        numbers[k] = helper[k];
    }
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
