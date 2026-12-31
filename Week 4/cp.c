#include <stdio.h>

// unsigned simply means that this sequence of 8 bits cannot be interpreted as
// negative values, since we know that chars can be written as
// integers through Unicode, so we need to ensure that the byte is never negative
typedef unsigned char BYTE;

// Technically now it is an array of char, not a string
int main(int argc, char *argv[])
{
    // The first arg the human types(recall argv[0] is the compiled file name: ./_name_)

    //
    // FILE *src = fopen(argv[1], "r"); // read the source
    // FILE *dest = fopen(argv[2], "w");
    // This is correct, but to be more technical we can use:

    FILE *src = fopen(argv[1], "rb"); // "rb" and "wb" are reffered to read binary and write binary so that we(or the computer) don't accidentally mistake the 2
    FILE *dest = fopen(argv[2], "wb");

    // Now we want to copy this file to the destination byte by byte

    // Now we don't have a datatype for a byte or a bit, but we can use typedef to make byte to be something significant

    BYTE b;

    // while I can read 1 byte at a time,
    while (fread(&b, sizeof(b), 1, src) != 0)
    {
        // write that byte to the file
        fwrite(&b, sizeof(b), 1, dest);
    }

    fclose(dest);
    fclose(src);

    // Now if we say want to copy "phonebook.csv" to a new file, say named "mycopy.csv", we can do it as follows:

    /*

    make cp
    ./cp "phonebook.csv" "mycopy.csv"

    And now if we navigate to "mycopy.csv"
    code mycopy.csv

    We will see the same contents as we would in the "phonebook.csv"

    */
}