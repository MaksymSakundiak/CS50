#include <cs50.h>
#include <stdio.h>

// Integer overflow - error that happens when you are trying to store a larger number than the type allows
// An int has 32 bits, so the largest int is 2,147,483,647 (2^31 - 1, one bit is used for the sign).
// Go past it and the value wraps around to -2,147,483,648 (strictly speaking, signed overflow is
// "undefined behaviour" in C, but in practice it wraps). Using long (64 bits, %li) delays the problem.

// Next topic is a Floating-point imprecision
// Computers have a finite number of bits, but there are infinitely many real numbers,
// so most decimals can only be stored approximately (e.g. 4/3 = 1.3333... goes on forever,
// and even 0.1 has no exact binary form).
//
// In this situation (depending on the data type chosen (e.g. float/double)) the number is stored to a certain precision
// That is, 4/3:
//   int:    4 / 3          = 1                      (integer division truncates the decimals)
//   float:  (float) 4 / 3  = 1.33333337306976318359... (only ~7 digits are correct)
//   double: (double) 4 / 3 = 1.33333333333333325932... (~16 digits correct, but still not exact)
// So: never compare floats with ==, and print with %.2f etc. to round.
int main(void)
{

    int dollars = 1;

    while (true)
    {
        // Can't go past the finite memory allocated (about +2 billion, 32-bit):
        // after 30 doublings we have $1,073,741,824 and the 31st wraps to -$2,147,483,648
        char c = get_char("Here's $%i. Double it or give it to the next person? ", dollars);
        if (c == 'y')
        {
            dollars *= 2;
        }
        else
        {
            break;
        }
    }

    // Integer division vs. casting
    int z = 3;
    int h = 4;
    printf("%i\n", h / z);             // 1        (truncated)
    printf("%f\n", (float) h / z);     // 1.333333 (cast BEFORE dividing keeps the decimals)
    printf("%.20f\n", (float) h / z);  // 1.33333337306976318359 (the imprecision shows up)
    printf("%.20f\n", (double) h / z); // 1.33333333333333325932
}
