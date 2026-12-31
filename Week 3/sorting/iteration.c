#include <stdio.h>
#include <cs50.h>
#include <string.h>

void draw(int n);

int main(void)
{
    draw(4);
}

// A function that draws a pyramid of height n, e.g. 4
// draw(4) => #
//            ##
//            ###
//            ####
//

void draw(int n)
{
    // # of rows, n rows
    for (int i = 0; i < n; i++)
    {
        // each column
        for (int j = 0; j < i + 1; j++) // print 1 instead of nothing on the first row, if it was j < i then the first row would be blank.

        /*
        Output:

        #
        ##
        ###
        */
        {
            printf("#");
        }
        printf("\n");
    }
}

/*
Input: draw(4)
Output:
#
##
###
####

*/
