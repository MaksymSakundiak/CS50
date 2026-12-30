// Algorithm:
/*

Named after Donald Shell, who published it in 1959.

Insertion sort is very fast if the array is almost sorted, and slow if small numbers sit far away from their place,
because it moves everything by only one position at a time. Shell sort fixes that: first compare elements that are
a large "gap" apart, so numbers can travel far in one step. Then make the gap smaller and repeat. The last gap is 1,
which is simply insertion sort, but by now the array is almost sorted.

The running time depends on which gaps you choose. With 1, 4, 13, 40, 121, ... (each is 3 * the previous + 1):

O(n^1.5)        worst case: slower than n log n, but far better than n^2
Ω(n log n)      best case: there are about log n gaps, and each needs about n checks
Extra memory:   O(1)

*/

#include <stdio.h>

void sort(int numbers[], int length);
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
    // Find the largest gap in 1, 4, 13, 40, ... that makes sense for this length
    int gap = 1;
    while (3 * gap + 1 < length)
    {
        gap = 3 * gap + 1;
    }

    while (gap > 0)
    {
        // Insertion sort, but jumping by gap instead of 1
        for (int i = gap; i < length; i++)
        {
            int value = numbers[i];
            int j = i;
            while (j >= gap && numbers[j - gap] > value)
            {
                numbers[j] = numbers[j - gap];
                j -= gap;
            }
            numbers[j] = value;
        }
        gap /= 3; // 40 -> 13 -> 4 -> 1 -> 0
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
