#include <cs50.h>
#include <stdio.h>

int main(void)
{

    // Other logical operators:

    /*

    Or  - ||   (true if at least one side is true)
    And - &&   (true only if both sides are true)
    Not - !    (flips true/false)

    C stops evaluating as soon as the answer is known ("short-circuit"):
    if c == 'y' is true, c == 'Y' is never checked.

    */
    // get_(type) prompts again if the input type is != type
    // (get_char also re-prompts if you type more than one character)
    // chars use single quotes 'y', strings use double quotes "y"
    char c = get_char("Do you agree? ");

    if (c == 'y' || c == 'Y')
    {
        printf("Thanks for agreeing to the terms and conditions\n");
    }
    else
    {
        printf("Not agreed\n");
    }
}
