// Algorithm:
/*

Take the numbers one by one and insert each of them into its place in the part that is already sorted, like sorting a hand of cards.

Here it's done with recursion and a second array: insert the first remaining number into sorted, then do the same with the rest(remain + 1) until nothing remains.

Inserting into k sorted numbers always takes about k steps in this version(walk past the smaller ones, then move all the larger ones), so it is
0 + 1 + 2 + ... + (n - 1) = n(n - 1)/2 => 𝚯(n^2).
If we start comparing at the END of the sorted part instead, an already sorted array needs only one comparison per number, which makes the best case Ω(n).

*/

#include <stdio.h>
#include <cs50.h>
#include <string.h>

void sort(int num[], int length);
void sorthelp(int remain[], int sorted[], int lenR, int lenS);
void toint(int arr[], int len);
int *insert(int first, int sorted[], int lenS);

int main(void)
{
    int numbers[] = {3, 5, 2, 1, 7, 8, 4, 9, 6, 10};
    int length = sizeof(numbers) / sizeof(numbers[0]); // total # of bytes / # of bytes per data type (here each is 4 so 40 / 4 = 10).
                                                       //  printf("%i", length);

    sort(numbers, length);
}

void sort(int remain[], int len)
{
    if (len == 0)
    {
        printf("The array is empty\n");
    }
    else
    {
        int sorted[len];
        sorthelp(remain, sorted, len, 0);
    }
}

void sorthelp(int remain[], int sorted[], int lenR, int lenS)
{
    if (lenR == 0)
    {
        toint(sorted, lenS);
    }
    else
    {
        insert(remain[0], sorted, lenS);
        sorthelp(remain + 1, sorted, lenR - 1, lenS + 1);
    }
}

// TODO: make it a string return type function
void toint(int arr[], int len)
{
    for (int i = 0; i < len; i++)
    {
        printf("%i ", arr[i]);
    }
    printf("\n");
}

int *insert(int first, int sorted[], int lenS)
{
    if (lenS == 0)
    {
        sorted[0] = first;
        return sorted;
    }
    else if (first <= sorted[0])
    {
        for (int i = lenS; i > 0; i--)
        {
            sorted[i] = sorted[i - 1];
        }

        sorted[0] = first;
        return sorted;
    }

    else
    {
        insert(first, sorted + 1, lenS - 1);
        return sorted;
    }
}

/*
Output:
1 2 3 4 5 6 7 8 9 10
*/
