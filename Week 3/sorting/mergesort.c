// Algorithm

// Merge sort relies on recursion, it turns out to be much faster than Bubble sort and Selection sort

// Pseudo code
/*

***BASE CASE***
If only one number (or none)
    Quit
Else
    Sort the left half of the array
    Sort the right half of the array
    Merge sorted halves

What does it mean to merge the already sorted lists?

1 3 4 5     0 2 5 7

Are the 2 lists we want to merge and we simply compare the values of the first el of the two of them and whichever is smaller, we put inside a new array, then we compare again without it, until both lists are used up

So the idea is to split the array until we reach a singleton, and then merge all the way back up all those singletons and then doubles and so on.

So for the array of size 8, we will have 3 levels of splitting and then each of the merging will take us n steps as we'll have 8 singletons on the last level, 4 groups of 2 on the second level and 2 groups of 4 on the first level

Thus the running time of merge sort is O(nlogn) [Extra memory: O(n) for the second array, the stack only needs O(logn)].
Similarly, this version does the same splitting and merging even if the array is already sorted, so in the best case it will also run in Ω(nlogn) and thus in 𝚯(nlogn).
(There is a trick for the best case: skip the merge if the two halves are already in order, that makes it Ω(n). See extra/TimSort.c)
*/

#include <stdio.h>
#include <cs50.h>
#include <string.h>

void sort(int numbers[], int length);
void merge_sort(int numbers[], int helper[], int left, int right);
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
    int helper[length]; // one second array for all the merging, so we don't create a new one every time
    merge_sort(numbers, helper, 0, length - 1);
}

// Sorts numbers[left] to numbers[right], both included
void merge_sort(int numbers[], int helper[], int left, int right)
{
    if (left >= right)
    {
        return; // base case: a single number is always sorted
    }
    int middle = left + (right - left) / 2;
    merge_sort(numbers, helper, left, middle);
    merge_sort(numbers, helper, middle + 1, right);
    merge(numbers, helper, left, middle, right);
}

void merge(int numbers[], int helper[], int left, int middle, int right)
{
    int a = left;       // the first number of the left half that hasn't been taken yet
    int b = middle + 1; // the same for the right half

    for (int k = left; k <= right; k++)
    {
        // Take from the left if the right half is used up, or if the left number is smaller (or equal)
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

    // Copy the merged numbers back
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
