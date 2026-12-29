#include <stdio.h>
#include <cs50.h>

int main(void)
{
    string s = "HI!";  // 4 bytes
    string t = "BYE!"; // 5 bytes
    printf("%s\n", s);
    printf("%s\n", t);

    // Or

    printf("%c%c%c\n", s[0], s[1], s[2]);
    printf("%c%c%c%c\n", t[0], t[1], t[2], t[3]);

    // A String is essentially just an array of characters

    // So we can write it as:
    printf("%c%c%c\n", s[0], s[1], s[2]);

    // Or, if we want integer values:

    printf("%i %i %i\n", s[0], s[1], s[2]);

    /*
    HI!
    HI!
    727333
    */

    // But what if we want to look after the 3rd element of this string, it should not exist, but we get:
    printf("%i %i %i %i\n", s[0], s[1], s[2], s[3]);
    // 72 73 33 0

    //
    // THE NULL CHARACTER
    //
    // By convention, the compiler will terminate the string with the last element being a pattern of 8 zero bits, or just a zero
    // more technically:
    // \0

    // So the string s will take up 4 bytes of memory, and it will look like this:

    /*
     s[0] = 'H'
     s[1] = 'I'
     s[2] = '!'
 *   s[3] = '\0'


    */

    // Furthermore, we can create an array of strings, which is just an array of an array, so it will look like this:

    string greet[2];

    greet[0] = "HI";
    greet[1] = "BYE";

    printf("%s\n", greet[0]);
    printf("%s\n", greet[1]);

    // Alternaively, we can print them out as characters:

    printf("%c%c\n", greet[0][0], greet[0][1]);
    printf("%c%c%c\n", greet[1][0], greet[1][1], greet[1][2]);
    printf("*");
}
