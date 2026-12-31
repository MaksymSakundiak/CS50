#include <stdio.h>

void swap(int *a, int *b);

int main(void)
{
    int x = 1;
    int y = 2;

    printf("x is: %i\n", x);
    printf("y is: %i\n", y);

    // We pass the addresses of x and y instead of values of x and y
    swap(&x, &y);
    printf("\n");

    printf("x is: %i\n", x);
    printf("y is: %i\n", y);
}

// Now our function takes in 2 pointers as args
void swap(int *a, int *b)
{
    // We access the value at the location that a points to, and assign it to tmp
    int tmp = *a;
    // We assign the value at the location that a points to, to the value that b points to
    *a = *b;
    // We assigned the value b points to, to the value of tmp
    *b = tmp;
}

/*
Output:
x is: 1
y is: 2

x is: 2
y is: 1


Now when we call the swap function, it actually will go to the frame of main and mdoify those values there, since a and b are pointers now to the values
x and y inside main


Now that we have a heap growing sort of downwards and a stack growing upwards, out goal is to be mindful when we deal with memory, that is we should not allocate too muc
memory using malloc just because we "may use it", rather we should allocate only as much as we absolutely need to.

Similarly we should be mindful of the amount of local variables and function calls we have, especially when we write recursive functions, we must be careful as to assess the
Big O complexity of the call stack, that is, we should be careful with how the call stack(how many function calls we get as the input grows(initially is big)) grows.

So the two, heap and stack, may collide, which is not good, but the only way we can really prevent it is by being mindful of how we use that memory
These collision are called:
[DEF'N(s)]:

1. heap overflow
2. stack overflow

named for the excessive use of eahc respectively

Similarly,

3. buffer overflow

happens when we try to use more memory than is actually allocated to the specific thins, say an array is allocated 12 bytes of memory, but we are trying to put too many values exceeding 12 bytes inside that array

*/