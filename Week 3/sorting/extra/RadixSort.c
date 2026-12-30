// Algorithm:
/*

Counting sort needs a counter for every possible value. Radix sort only ever needs 10 of them, because it sorts by
one DIGIT at a time: first by the ones, then by the tens, then by the hundreds...

Why does it work when we begin with the least important digit? Because every pass is "stable": numbers with the same
digit keep the order they already had. So after sorting by tens, numbers with equal tens are still sorted by their ones.

With n numbers of at most d digits:

O(d * (n + 10)), which is usually written O(d * n)
Extra memory:   O(n)

This is how punched cards were sorted by machine, long before computers.
This version works for numbers that are 0 or larger.

*/

#include <stdio.h>

void sort(int numbers[], int length);
void sort_by_digit(int numbers[], int length, int place);
void print(int numbers[], int length);

int main(void)
{
    int numbers[] = {170, 45, 75, 90, 802, 24, 2, 66};
    int length = sizeof(numbers) / sizeof(numbers[0]);

    printf("Before: ");
    print(numbers, length);

    sort(numbers, length);

    printf("After:  ");
    print(numbers, length);
}

void sort(int numbers[], int length)
{
    int max = 0;
    for (int i = 0; i < length; i++)
    {
        if (numbers[i] > max)
        {
            max = numbers[i];
        }
    }

    // place is 1, 10, 100, ... A long, so that it can't overflow for very large numbers
    for (long place = 1; max / place > 0; place *= 10)
    {
        sort_by_digit(numbers, length, place);
    }
}

void sort_by_digit(int numbers[], int length, int place)
{
    // How many numbers have the digit 0, the digit 1, ...?
    int counts[10] = {0};
    for (int i = 0; i < length; i++)
    {
        counts[numbers[i] / place % 10]++;
    }

    // Where does the group of each digit start?
    int start[10];
    start[0] = 0;
    for (int d = 1; d < 10; d++)
    {
        start[d] = start[d - 1] + counts[d - 1];
    }

    // Put each number into the next free spot of its group, from left to right (this keeps it stable)
    int output[length];
    for (int i = 0; i < length; i++)
    {
        int digit = numbers[i] / place % 10;
        output[start[digit]] = numbers[i];
        start[digit]++;
    }

    for (int i = 0; i < length; i++)
    {
        numbers[i] = output[i];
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
Before: 170 45 75 90 802 24 2 66
After:  2 24 45 66 75 90 170 802
*/
