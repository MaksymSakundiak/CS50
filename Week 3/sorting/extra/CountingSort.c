// Algorithm:
/*

Sorting WITHOUT comparing any two numbers!

If we know that all numbers are between 0 and some small maximum, just count how often each value appears,
then write every value back that many times.

With n numbers and k possible values:

O(n + k), Ω(n + k) and so 𝚯(n + k)
Extra memory:   O(k)

This beats n log n, but only if k is small. To sort 10 numbers between 0 and 2,000,000,000 we would need two billion counters.
This version works for numbers that are 0 or larger.

*/

#include <stdio.h>

void sort(int numbers[], int length);
void print(int numbers[], int length);

int main(void)
{
    int numbers[] = {4, 1, 3, 4, 0, 2, 1, 4};
    int length = sizeof(numbers) / sizeof(numbers[0]);

    printf("Before: ");
    print(numbers, length);

    sort(numbers, length);

    printf("After:  ");
    print(numbers, length);
}

void sort(int numbers[], int length)
{
    // Find the largest value, so that we know how many counters we need
    int max = 0;
    for (int i = 0; i < length; i++)
    {
        if (numbers[i] > max)
        {
            max = numbers[i];
        }
    }

    // counts[v] will be how many times the value v appears. All counters start at 0
    int counts[max + 1];
    for (int v = 0; v <= max; v++)
    {
        counts[v] = 0;
    }
    for (int i = 0; i < length; i++)
    {
        counts[numbers[i]]++;
    }

    // Write each value back as often as it was counted
    int next = 0;
    for (int v = 0; v <= max; v++)
    {
        for (int c = 0; c < counts[v]; c++)
        {
            numbers[next] = v;
            next++;
        }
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
Before: 4 1 3 4 0 2 1 4
After:  0 1 1 2 3 4 4 4
*/
