#include <stdio.h>

typedef char *string;

int main(void)
{
    string s = "Hello!";
    printf("%s\n", s);
    printf("%p\n", s);
}

// Or equivalently:

// char *s = "Hello!";
