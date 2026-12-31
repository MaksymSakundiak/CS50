// What is inside an array that we never initialized? Garbage values: whatever was left in that memory by something that used it before us

#include <stdio.h>

int main(void)
{
    int scores[1024]; // no values assigned!

    for (int i = 0; i < 1024; i++)
    {
        printf("%i\n", scores[i]);
    }

    /*
    Garbage values(different ones on every computer, and maybe on every run):

    0
    0
    0
    0
    0
    0
    0
    0
    0
    0
    1798232768
    1
    1798233666
    1
    1798232704
    1
    -191415824
    1
    -191029488
    2
    -190933408
    2
    -190932840
    2
    -190932264
    2
    -193784128
    2
    ...
    ...
    ...

    It starts with ten zeros, but that's just luck: seeing a 0 doesn't mean that it was initialized.

    To fix it, give every element a value before reading it, either in a loop, or straight away:

    int scores[1024] = {0}; // all 1024 elements are 0
    */
}
