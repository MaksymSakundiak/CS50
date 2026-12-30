// Algorithm:
/*

Think of selection sort, but with a much faster way to find the largest number.

Read the array as a tree: the children of numbers[i] are numbers[2 * i + 1] and numbers[2 * i + 2].
In a "max heap" every parent is at least as large as its children, so the largest number of all is at the top, numbers[0].

1. Turn the array into a heap.
2. Swap the top (the largest) with the last element of the heap. It's now in its final place.
3. The new top is probably too small, so let it sink down to where it belongs. That takes only about log n steps,
   because the tree has only about log n levels.
4. Repeat 2 and 3 until the heap is empty.

O(n log n)      always, there is no bad input
Ω(n log n)      (if the numbers are all different)
Extra memory:   O(1), better than merge sort

In practice it's usually slower than quick sort, because it jumps around in memory a lot.

*/

#include <stdio.h>

void sort(int numbers[], int length);
void sink(int numbers[], int parent, int length);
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
    // Build the heap: start at the last element that has a child and go backwards
    for (int i = length / 2 - 1; i >= 0; i--)
    {
        sink(numbers, i, length);
    }

    // Move the largest to the end, shrink the heap by one, repair it, repeat
    for (int last = length - 1; last > 0; last--)
    {
        swap(numbers, 0, last);
        sink(numbers, 0, last);
    }
}

// Let numbers[parent] sink until both of its children are smaller
void sink(int numbers[], int parent, int length)
{
    while (2 * parent + 1 < length)
    {
        int child = 2 * parent + 1; // the left child
        if (child + 1 < length && numbers[child + 1] > numbers[child])
        {
            child++; // the right child exists and is larger
        }
        if (numbers[parent] >= numbers[child])
        {
            return;
        }
        swap(numbers, parent, child);
        parent = child;
    }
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
