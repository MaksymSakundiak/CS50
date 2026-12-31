#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    // We initiallize 2 pointers, but do not yet specify their values,
    // For now they point to really nothing(or garbage values?)
    int *x;
    int *y;

    // Now simply assign the address allocated for 1 integers (4 bytes)
    x = malloc(sizeof(int));

    // Assign the value to that int at that address(Now it's not any arbitrary/garbage value)
    *x = 42;
    // This is bad:
    // *y = 13;
    // We dereference the pointer to the pointee that does not exist, so first we need to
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
}