#include <stdio.h>

int main(void)
{
    char c1 = 'H';
    char c2 = 'I';
    char c3 = '!';

    printf("%c%c%c\n", c1, c2, c3);

    // We can also use other format specifiers and print them as integers instead:

    printf("%i %i %i\n", c1, c2, c3); // don't even need to cast them to int

    // 72 73 33
}