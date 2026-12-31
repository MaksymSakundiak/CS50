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
    // We go to the location that a points to and store there the value that b points to
    *a = *b;
    // We go to the location that b points to and store there the value of tmp
    *b = tmp;
}

/*
Output:
x is: 1
y is: 2

x is: 2
y is: 1


Now when we call the swap function, it actually will go to the frame of main and modify those values there, since a and b are pointers now to the variables
x and y inside main
(a and b are still copies, but copies of ADDRESSES, and a copy of an address leads to the same place)


Now that we have a heap growing sort of downwards and a stack growing upwards, our goal is to be mindful when we deal with memory, that is we should not allocate too much
memory using malloc just because we "may use it", rather we should allocate only as much as we absolutely need to.

Similarly we should be mindful of the number of local variables and function calls we have, especially when we write recursive functions, we must be careful to assess the
Big O complexity of the call stack, that is, how many function calls are on the stack at the same time as the input grows.

So the two, heap and stack, may collide, which is not good, but the only way we can really prevent it is by being mindful of how we use that memory
These collisions are called:
[DEF'N(s)]:

1. heap overflow
2. stack overflow

named for the excessive use of each respectively
(on a real computer they rarely meet: the stack has a limit, about 8 MB on my Mac, and the program crashes when it goes past it(segmentation fault, see Week 3/sorting/recursion.c).
And if there is no memory left for malloc, it returns NULL)

Similarly,

3. buffer overflow

happens when we try to use more memory than is actually allocated to the specific thing, say an array is allocated 12 bytes of memory, but we are trying to put more than 12 bytes inside that array

*/
