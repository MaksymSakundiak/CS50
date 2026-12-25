#include <cs50.h>
#include <stdio.h>

void col(int n);
void square(int n);

// Constants - permanently defined values (the compiler gives an error if you try to change them):
/*

Syntax:

const _type_ _name_ = _value_;

e.g.

const int n = 3;

Naming a value like this also avoids "magic numbers" (unexplained numbers in the code).

*/

int main(void)
{
    // A row of 4 question-mark blocks: ????
    for (int i = 0; i < 4; i++)
    {
        printf("?");
    }
    printf("\n");
    col(3);
    square(4);
}

// To print columns:
void col(int n)
{

    for (int i = 0; i < n; i++)
    {
        printf("#\n"); // include \n so each brick is on its own line
    }
    printf("\n");
}

// Nested loops: the inner loop runs completely for EACH lap of the outer loop,
// so an n x n square prints n * n characters
void square(int n)
{
    // For each row
    for (int i = 0; i < n; i++)
    {
        // For each column
        for (int j = 0; j < n; j++)
        {
            printf("k");
        }
        // Move to the next line after every row
        printf("\n");
    }
}
