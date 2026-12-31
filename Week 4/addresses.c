#include <stdio.h>
#include <cs50.h>
#include <string.h>

int main(void)
{
    int n = 50;
    printf("%i\n", n);

    printf("%p\n", &n); // %p is just used to display a memory address, &n is used to get the memory address of that variable.
    // Output: 0x16cf3aaec (that variable lives somewhere in the computer's memory at that address)
    // The address can be a different one every time we run the program, the computer decides where to put it

    // So what happens here is a memory location of 4 bytes is allocated for the integer n. In printf("%i\n", n) the program goes and finds
    // this integer by its memory address, and hands a copy of the value to printf, which prints it out
    // When we created the variable n, it also got its own memory address that we can access it by.
    // Something like 0x123, at a specific memory location (in hexadecimal notation)

    // So what can we use this for?

    // We are going to introduce two new pieces of syntax:
    // & - "address of": &n is the address of n
    // * - "go to": *p is the value at the address p (see pointers.c)
}
