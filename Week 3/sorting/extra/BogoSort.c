// Algorithm:
/*

The worst sorting algorithm that still works (sooner or later):

While the array isn't sorted
    Shuffle it

n numbers can be in n! different orders and only one of them is right (if they're all different), so we need n! shuffles
on average. That's 24 for 4 numbers, 40,320 for 8, and 2,432,902,008,176,640,000 for 20.

O(infinity)     worst case: it may never finish
𝚯(n * n!)       on average
Ω(n)            best case: it's already sorted and we only check

Don't try it with more than 9 or 10 numbers.

*/

#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

void sort(int numbers[], int length);
bool sorted(int numbers[], int length);
void shuffle(int numbers[], int length);
void swap(int numbers[], int i, int j);
void print(int numbers[], int length);

int main(void)
{
    int numbers[] = {5, 2, 6, 1, 4, 3};
    int length = sizeof(numbers) / sizeof(numbers[0]);

    printf("Before: ");
    print(numbers, length);

    sort(numbers, length);

    printf("After:  ");
    print(numbers, length);
}

void sort(int numbers[], int length)
{
    srand(time(NULL)); // a different sequence of random numbers every second

    int shuffles = 0;
    while (!sorted(numbers, length))
    {
        shuffle(numbers, length);
        shuffles++;
    }
    printf("Needed %i shuffles\n", shuffles);
}

bool sorted(int numbers[], int length)
{
    for (int i = 0; i < length - 1; i++)
    {
        if (numbers[i] > numbers[i + 1])
        {
            return false;
        }
    }
    return true;
}

// The Fisher-Yates shuffle: swap each element with a random one that comes before it (or with itself)
void shuffle(int numbers[], int length)
{
    for (int i = length - 1; i > 0; i--)
    {
        swap(numbers, i, rand() % (i + 1));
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
Output (the number of shuffles is different every time):
Before: 5 2 6 1 4 3
Needed 512 shuffles
After:  1 2 3 4 5 6
*/
