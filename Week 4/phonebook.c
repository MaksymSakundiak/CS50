// A program whose data doesn't just get deleted from memory when it quits, since it's saved in a file

#include <cs50.h>
#include <stdio.h>
#include <string.h>

int main(void)
{
    // .csv - comma separated values

    // fopen - opens a file called phonebook.csv
    // "w" - per documentation, allows us to write to the file. "w" and "a" create the file if it doesn't exist yet, "r"(read) doesn't, it returns NULL

    // file is now a pointer to the chunk of memory that represents that file, and
    // FILE is a data type, a struct that is defined via typedef inside stdio.h

    // --------------------------------------------------------------------------------
    // FILE *file = fopen("phonebook.csv", "w");
    // --------------------------------------------------------------------------------

    FILE *file = fopen("phonebook.csv", "a");

    // Adding error checking whenever we deal with functions that return pointers: they return NULL if something went wrong
    if (file == NULL)
    {
        return 1;
    }

    char *name = get_string("name: \n");
    char *number = get_string("number: \n");

    // Now we'll print the values of name and number to the file, we pass the file we want to print them to,
    // additionally the "string" that we want to put there, which in this case has no additional text, except
    // 2 format specifiers for the 2 following strings that we want to print there: name and number
    fprintf(file, "%s,%s\n", name, number);

    // Close the file so that everything is actually saved: until then, part of it may still wait in a buffer in memory
    fclose(file);

    return 0;

    /*
    So now this program(with "w") created a file named "phonebook.csv" and "wrote" there 2 values separated by a comma

    Input:
    name:
    mak
    number:
    +1-234

    Output:
    "phonebook.csv"

        mak,+1-234


    But now whenever we run the program again, it will overwrite the contents of the file that are initially there(already at fopen) and
    replace them with the new output, if we want to avoid that, we want to use "a" for append instead of "w" for write, "a" will append the new input to the
    file instead of overwriting the current content of it.
    */
}
