#include <stdio.h>
#include <cs50.h>

int main(void)
{
    string s = "HI!";
    printf("%s\n", s);

    printf("%p\n", s);

    // Each is 1 byte away from the next one
    printf("%p\n", &s[0]);
    printf("%p\n", &s[1]);
    printf("%p\n", &s[2]);
    printf("%p\n", &s[3]);
    printf("%p\n", &s[4]); // already past the \0: we may calculate this address, but not read what is there

    // Now this string will be stored in memory as 4 blocks of chars, taking up 4 bytes in total since we must account for the null character:

    //  H    I     !   \0
    // s[0] s[1] s[2] s[3]

    // All of these chars are addressable, so each of them gets an individual memory address, so 4 new memory addresses, but these addresses must be CONTIGUOUS("back to back to back to back")
    // e.g. 0x123 0x124 0x125 0x126

    // But the actual value of s is an address to the first element in this char array
    // So s itself is a POINTER.

    // It is sufficient to only store the address of the first element since an array is contiguous and the null char tells functions like printf and strlen when to stop.

    // So a string s is simply a pointer, thus these 2 are equivalent:

    // -------------------------------------------------
    // string s = "HI!"
    // char *s = "HI!", s is an address of a char 'H'.
    // -------------------------------------------------

    /*
    Using typedef we can define custom data types as well as "redefine" or "extend" the current ones.
    We've seen the following before:

    typedef struct {
        string name;
        string number;
    } person;

    Where we defined a custom struct called person that has 2 fields

    We can also use typedef as follows:

    typedef int integer;

    And after that use integer and int interchangeably, that is we can define an int as follows:

    integer n = 6;

    Similarly, cs50's library did the following to the string, which does not exist as is in C:

    typedef char *string;

    and now we can refer to the string as if it is a char * (a pointer to a char, the first one of the string)

    [See p3.c...]

    */
}
