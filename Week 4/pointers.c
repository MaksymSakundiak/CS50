// Pointer - is a variable that can store the address of a value in memory

#include <stdio.h>
#include <cs50.h>

int main(void)
{
    // So we now can do the following:
    int n = 5;
    int *p = &n;

    printf("%p\n", p); // no asterisk here, since we want to print the address itself, and that's exactly what p stores (with *p we'd get the integer).

    // Alternatively, we can write:
    /*
    int* p = &n;
    int * p = &n;
    int *p = &n;

    all these are valid when declaring a pointer, but the convention is the last option.

    */
    // The asterisk here means that p(name of a pointer) stores the ADDRESS of an integer, it is not itself an integer
    // and &n simply gets the address of the variable n in memory.

    /*
    Usually, pointers take up 8 bytes of memory, twice as much as integers do, because addresses are 64 bits long on today's computers
    (with 32 bits we could only count up to about 4 billion, that is 4 GB of memory). It doesn't matter what they point to.

    So now, somewhere in memory lives another variable(pointer), and its value is the address of the variable n;

    Pictorially, we usually abstract away and do not write a memory block of p with the address included(don't really care that much about the actual address)
    Rather we draw the block as:
    -------------                       ---------------
    |           |     Instead of        |  0x123....  |
    |     p     |                       |      p      |
    -------------                       ---------------

    and we simply draw an arrow to the variable it points to, to signify that p is actually a pointer

    ----------->   ------------------
    Value          |       5        |
    Address        |     0x123...   |
                   ------------------


    */

    // We also can use pointers to actually access the value of n(5) using a pointer p

    // We can do it by writing:

    printf("%i\n", *p); // We prefix p with an asterisk to access the value of n (another use of the * operator, it means "go to that address") and obviously we change the format specifier to %i to display an integer
    // Output: 5.

    /*
    It works in the other direction as well, we can change n without writing its name:

    *p = 6; // go to the address in p and store 6 there, so now n is 6

    So far, we have two new operators:

    1. & - get the address of a variable.            int *p = &n;
    2. * - go to an address: read or change the value there.   *p

    The * in "int *p" is part of the type("p is a pointer to an int"), the * in "*p = 6" is the operator.
    */
}
