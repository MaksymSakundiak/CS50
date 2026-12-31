// A program that doesn't just get deleted from memory when it quits

#include <cs50.h>
#include <stdio.h>
#include <string.h>

int main(void)
{
    // .csv - comma separated values

    // fopen - opens a file (whether or not it exists yet, called phonebook.csv)
    // "w" - per documentation, allows us to write to the file

    // file is now a pointer to the chunk of memory that represents that file, and
    // FILE is a data type, a struct that is hardcoded in C via typedef inside stdio.h

    // --------------------------------------------------------------------------------
    // FILE *file = fopen("phonebook.csv", "w");
    // --------------------------------------------------------------------------------

    FILE *file = fopen("phonebook.csv", "a");

    // Adding error checking whenever we deal with pointers, function calls from other libraries
    if (file == NULL)
    {
        return 1;
    }

    char *name = get_string("name: \n");
    char *number = get_string("number: \n");

    // Now we'll print the values of name and number to the file, we pass the file we want to print them to
    // additionally the "string" that we want to put there, which in this case has no additional text, except
    // 2 format specifiers for the 2 following strings that we want to print there: name and number
    fprintf(file, "%s,%s\n", name, number);

    // Close the file so that it is effectively saved
    fclose(file);

    return 0;

    /*
    So now this program created a file named "phonebook.csv" and "wrote" there 2 values separated by a comma

    Input:
    name:
    mak
    number:
    +1-234

    Output:
    "phonebook.csv"

        mak,+1-234


    But now whener we run the program again, it will overwrite the contents of the file that are initally there and
    update them with new output, if we want to avoid that, we want to use "a" for append instead of "w" for write, "a" will append the new input to the
    file instead of overwritting the current content of it.
    */
}