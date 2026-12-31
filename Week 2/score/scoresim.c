#include <stdio.h>
#include <cs50.h>

// Now we would like to abstract away once again and instead of typing scores[0], scores[1].... and so on manually(which will get tedious for large # of elements in the array)
// in the printf line, we would like to assume that we have a function called average that will compute the average for all
// of the elements of our Array, and then create that function
float average(int length, int arr[]);

int main(void)
{
    const int N = 3;
    int scores[N];

    for (int i = 0; i < N; i++)
    {
        scores[i] = get_int("Score: ");
    }

    printf("Average: %f\n", average(N, scores));
}

// Here we are passing length as a separate arg to our function as opposed to accessing the length of an array through something like sizeof(arr) which still returns the size in bytes, not in # of elements
// And we can do it outside this function, but inside it, arr is simply a POINTER to scores, rather than a copy of that array, so sizeof(arr) gives 8 bytes (the size of that address, not of the array).
// Which would give 12 bytes if we were to use sizeof(scores) outside this function on the actual array as opposed to the pointer to it. There, sizeof(scores) / sizeof(scores[0]) = 12 / 4 = 3 is the length.
float average(int length, int arr[])
{
    int sumsofar = 0;
    for (int i = 0; i < length; i++)
    {
        sumsofar += arr[i];
    }
    return (sumsofar / (float)length);
}

// Whenever we create a function that takes an ARRAY as its input, we're gonna have to pass the length of that array into the function as well
// To specify that you want to take in the array instead of an int, we use int _name_[] - [] to differentiate the two.
