#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    // We declare 2 pointers, but do not yet specify their values,
    // For now they contain garbage values, so they point to some random place(not to "nothing", that would be NULL, and we'd have to write it ourselves)
    int *x;
    int *y;

    // Now simply assign the address allocated for 1 integer (4 bytes)
    x = malloc(sizeof(int));
    if (x == NULL)
    {
        return 1;
    }

    // Assign the value to that int at that address(Now it's not an arbitrary/garbage value anymore)
    *x = 42;
    // This is bad:
    // *y = 13;
    // We dereference(go to) a pointer whose pointee does not exist, so first we need to
    // allocate some memory for it and assign that address to y so that y points there

    /*
    We can do this:
    */

    // Now y points to the same place x points to
    y = x;

    // And now we can reassign that value to something else:

    *y = 13;

    printf("%i\n", *y);
    printf("%i\n", *x); // 13, since x points there as well

    // One malloc, so one free. y points to the same block, so calling free(y) as well would be a mistake(double free)
    free(x);
}
