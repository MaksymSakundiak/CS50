// Algorithm:

/*
Walk down the array checking for the smallest number, store its index in a variable and update it every time you see a smaller value
Now that you walked down the entire array, you swap the smallest number with the one that is in the first place [0]: the smallest goes to the first place,
and the number that was there goes to the place where the smallest one was.
Then you repeat the process for the rest of the array(starting at [1], then [2], ...) until all the elements are in place

The algorithm should take (in the worst case) (n - 1) steps of checking initially, where n represents the size of the array(length)
On the second step the size is now 1 smaller, so (n - 2) steps...

(n - 1) + (n - 2) + (n - 3) +...+ 1 = n(n - 1)/2 = n^2/2 - n/2

Which lands in the O(n^2) as we don't care about the lower order terms(n/2) and constant factors(1/2).

Though here we don't have any checking at any step whether the array is already sorted, so we proceed anyway with the algorithm, which places it in the Ω(n^2) and thus in
𝚯(n^2), which is not a very good running time.

Pseudo code:

For i from 0 to n - 1:
    Find the smallest number between numbers[i] and numbers[n - 1]
    Swap the smallest number with numbers[i]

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

// Selection sort: 𝚯(n^2) comparisons, but at most (n - 1) swaps
void sort(int numbers[], int length)
{
    // The last element is in place automatically once all the others are, so stop at length - 1
    for (int i = 0; i < length - 1; i++)
    {
        // Find the INDEX of the smallest number between numbers[i] and numbers[length - 1]
        // (we need the index rather than the value, so that we know where to swap)
        int smallest = i;
        for (int j = i + 1; j < length; j++)
        {
            if (numbers[j] < numbers[smallest])
            {
                smallest = j;
            }
        }

        // Swap it with numbers[i]. Everything up to and including i is now sorted
        swap(numbers, i, smallest);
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
