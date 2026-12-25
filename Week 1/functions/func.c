#include <cs50.h>
#include <stdio.h>

// A function must be declared before its first usage (the compiler reads the file top to bottom)

// Though it is a good design choice to keep the main function at the top
// The Solution is a Prototype:

/*
Prototype: a promise to the compiler that such a function will exist (defined further down)

Syntax:

_return type_ _name_(_args_);     <- note the semicolon

Which is also known as the signature of the function

Declaration (prototype) = name + inputs + output, ends with ;
Definition              = the signature again + the body in { }

*/

// Prototypes:
void meow1(int n);
int get_n(void);
void meow(void);

int main(void)
{
    int n = get_n();
    meow1(n);
    return 0; // 0 = success (main returns 0 automatically if you leave this out)
}

// We can now write a function that takes int n as an input for the number of times we would like to meow
// n here is a PARAMETER; the value passed in a call, like meow1(3), is an ARGUMENT.
// The argument is COPIED into n, so changing n in here doesn't change the caller's variable.

void meow1(int n)
{
    for (int i = 0; i < n; i++)
    {
        printf("meow\n");
    }
}

// A function that checks for non-negative integers (keeps asking while n < 0):
int get_n(void)
{
    int n;
    do
    {
        n = get_int("What's n? ");
    }
    while (n < 0);
    // Now we return the value, since our function will return an integer instead of nothing (void)
    return n;
}

// A function that does meowing (not used by main above, kept as an example)

void meow(void)
{
    printf("meow\n");
}

// Returns nothing, and takes no input

// Syntax:
/*

_return type_ _name_(_args_)
{
    _body_
}

*/
