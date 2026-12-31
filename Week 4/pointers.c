// Pointer - is a varible that can store the address of a value in memory

#include <stdio.h>
#include <cs50.h>

int main(void)
{
    // So we now can do the following:
    int n = 5;
    int *p = &n;

    printf("%p\n", p); // don't have to put an aterisk here, since * is only used to indicate that it is a pointer to an integer.

    // Alternatively, we can write:
    /*
    int* p = &n;
    int * p = &n;
    int *p = &n;

    all these are valid when declaring a pointer, but the convention is the last option.

    */
    // The asterisk here means that p(name of a pointer) stores a value of an integer, not itslef is an integer
    // and &n simply gets the address of the variable n in memory.

    /*
    Usually, pointers to integers take up about 8 bytes of memory, twice as much as integers do, just because it is more conventient

    So now, somewhere in memory lives a another variable(pointer) of the value of an address of the variable n;

    Pictorally, we usually abstract away and do not write a memory block of p with the address included(don't really care that much about the actual address)
    Rather we draw the block as:
    -------------                       ---------------
    |           |     Instead of        |  0x123....  |
    |     p     |                       |      p      |
    -------------                       ---------------

    an we simply draw an arrow to the variable it points to, to signify that p is actually a pointer

    ----------->   ------------------
    Value          |       50       |
    Address        |     0x123...   |
                   ------------------


    */

    // We also can use pointers to actually access the value of n(50) using a pointer p

    // We can do it by writing:

    printf("%i\n", *p); // We prefix p with an asterisk to access the value of n (Another application/use of a * operator) and obviously we change the format specifier to %i to display an integer
    // Output: 5.

    /*
    So far, we have to uses of pointers:

    1. Access the memory of a variable.
    2. Access the value of that variable.

    */
}
