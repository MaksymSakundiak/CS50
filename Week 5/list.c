#include <stdio.h>
#include <stdlib.h>

void show(int *p, int len);

int main(void)
{
    int list[3];

    list[0] = 1;
    list[1] = 2;
    list[2] = 3;

    show(list, 3);

    // Now we can remember that we sort of have some kind of an equivalence between pointers and array,
    // and we may implement it as follows:

    // define a pointer pointing to the first byte in the memory we allocate for our array of ints

    // treat listp as an array(sortof)
    int n = 3;
    int *listp = malloc(n * sizeof(int));

    // Still need to do the error checking:
    if (listp == NULL)
    {
        return 1;
    }

    listp[0] = 1; // or equivalently *listp = 1; *(listp + 1) = 2; ....
    listp[1] = 2;
    listp[2] = 3;

    show(listp, n);

    /*
    So now as the time passes and we decide that we need more space than just 3 integers, we can of course
    change the 3 say to a 4 and recompile it, but we would like to be able to EXPAND IT WHILE THE PROGRAM IS STILL RUNNING

    Like we would add a new phone contact we don't want the phone to completely reboot and restart, but rather the Contacts program to ask the phone
    for MORE MEMORY.


    */

    int t = 4;

    // We can use realloc instead

    // first arg is the pointer we want to reallocate memory for, second is how much memory.
    // so realloc will see if it can allocate the next contiguous bytes in memory, if not, then it will look somewhere else in memory to find a place for my "array"
    // and then it will also copy the existing values there (so we still need to assign new ones after, because after realloc, there exist garbage ones for now)
    // Why tmp and not simply listp = realloc(listp, ...)? If there isn't enough memory, realloc returns NULL, but the old block still exists.
    // We would overwrite the only pointer to it, so we could never use or free it again (a memory leak)
    int *tmp = realloc(listp, t * sizeof(int));

    // Still need to check for the NULL output
    if (tmp == NULL)
    {
        // Need to free the old block, it's still ours (when the program quits, the memory gets freed anyway, but it is still a good practice to free it)
        free(listp);
        return 1;
    }

    // Do not need this loop anymore:
    /*

    for (int i = 0; i < 3; i++)
    {
        tmp[i] = listp[i];
    }

    */

    // Assign new values
    tmp[3] = 4;

    show(tmp, t);

    // I first wrote free(listp); here as well, to free the original list. But realloc has already done that!
    // (either the block simply got larger and is still the same one, or the values were copied and the old block was freed)
    // Freeing it again is a "double free", and the program crashes at this line

    // make our listp pointer, point to where tmp points to
    listp = tmp;

    // One block, one free
    free(listp);

    return 0;
}

void show(int *p, int len)
{
    for (int i = 0; i < len; i++)
    {
        printf("%i\n", p[i]);
    }
    printf("\n");
}

/*
Growing by 1 each time is a bad idea when there are many numbers. In the worst case everything has to be copied each time:
1 + 2 + 3 + ... + (n - 1) copies, and that's O(n^2), just like in selection sort.
If we DOUBLE the size whenever it's full, there are fewer than 2n copies in total: O(n). See extra/growing.c

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#growing
*/
