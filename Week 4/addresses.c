#include <stdio.h>
#include <cs50.h>
#include <string.h>

int main(void)
{
    int n = 50;
    printf("%i\n", n);

    printf("%p\n", &n); // %p is just used to display memory address, &n is used to access the memory address of that variable.
    // Output: 0x16cf3aaec (that variable lives somewhere in the computer's memory at that address)

    // So what happens here is memory location of ~4 bytes is allocated for the integers n, and printf goes and finds this integer and prints it out
    // The way it finds the integer, is by loooking up its memory address
    // When we created the variable n, it also got it's own memory address that we can access it by.
    // Something like 0x123, at a specific memory location (in hexadecimal notation)

    // So what can we use this for?

    // We are going to introduce two new pieces of syntax:
    // & and *
}
