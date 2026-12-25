// Conditionals

#include <stdio.h>

int main(void)
{
    int x = 5;
    int y = 6;

    if (x < y)
    {
        printf("Yay\n");
    }
    else if (x > y)
    {
        printf("Not Yay\n");
    }
    else
    {
        printf("They're equal\n");
    }
}

// Comparison operators (the result is true or false):

/*

>   greater than
<   less than
>=  greater than or equal to
<=  less than or equal to
==  equal to            (two equals signs!)
!=  not equal to

*/

// Assignment is NOT a comparison:

/*

=   stores the value on the right into the variable on the left (x = 5;)
    writing if (x = 5) by accident assigns 5 and is always true!
+= -= *= /= %=   shorthand, e.g. x += 2; means x = x + 2;

*/

// Logical operators:

/*

&&  and - true only if both sides are true
||  or  - true if at least one side is true
!   not - flips true/false

*/

// Arithmetic operators:

/*

+ - * /   (int / int truncates: 7 / 2 == 3)
%         remainder (modulo): 7 % 2 == 1

*/

// ... is not an operator: it appears in function declarations such as
// int printf(const char *format, ...);
// and means the function accepts a variable number of extra arguments (a "variadic" function).

// Data Types:

/*

bool   - true/false (1 byte)
char   - single character, e.g. 'A' (1 byte, stored as a number: 'A' is 65)
int    - 32 bits (4 bytes): about 4 billion values, exactly -2,147,483,648 to 2,147,483,647
long   - 64 bits (8 bytes): up to about 9.2 quintillion
float  - real number with a decimal point, 32 bits total (about 7 significant digits)
double - same but 64 bits total (about 15-16 significant digits) - still finite though!
string - text, e.g. "hello" (CS50's nickname for char *, explained in Week 4)
...

*/

// Functions from cs50 library (each one re-prompts if the input has the wrong type)

/*

get_char
get_double
get_float
get_int
get_long
get_string

*/

// Format specifiers

/*

%c   - print out a char
%f   - print out a floating point value (float or double), 6 decimals by default
%.2f - print a floating point value with exactly 2 decimals (rounded)
%i   - print out an int (%d does the same)
%li  - print out a long (short for long integer)
%s   - print out a string
%%   - print a literal percent sign

*/
