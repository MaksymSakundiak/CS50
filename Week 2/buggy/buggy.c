#include <stdio.h>
#include <cs50.h>

// Prototype
void print_column(int h);

int main(void)
{
    int g = get_int("What's the height? ");
    print_column(g);
    // for (int i = 0; i <= 3; i++) // should be < not <=
    // {
    //     printf("#\n");
    // }
}

// Now that we have abstracted away, it may now seem that it is more complicated to debug it as opposed to the simpler version
// Can use debug50 (and "step into" to walk into print_column)

// Debugger - a piece of software, lets you pause or slow down the execution of the code to walk through it
// line by line.
void print_column(int h)
{

    for (int i = 0; i < h; i++)
    {
        printf("#\n");
    }
}

// Garbage value - a random value/leftover data that sits in the memory location allocated to the variable
// but that variable hasn't been assigned a value yet.
