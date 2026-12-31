#include <stdio.h>

// unsigned simply means that this sequence of 8 bits cannot be interpreted as
// negative values, since we know that chars are stored as
// integers(ASCII), so we need to ensure that the byte is never negative: 0 to 255 instead of -128 to 127
typedef unsigned char BYTE;

// string argv[] without cs50's library: an array of char *, so an array of addresses of strings
int main(int argc, char *argv[])
{
    // The first arg the human types(recall argv[0] is the compiled file name: ./_name_)
    // Without this check argv[1] or argv[2] would be missing, and the program would crash(segmentation fault)
    if (argc != 3)
    {
        printf("Usage: ./cp source destination\n");
        return 1;
    }

    // FILE *src = fopen(argv[1], "r"); // read the source
    // FILE *dest = fopen(argv[2], "w");
    // This is correct, but to be more technical we can use:

    FILE *src = fopen(argv[1], "rb"); // "rb" and "wb" stand for read binary and write binary: copy the bytes exactly as they are
    if (src == NULL) // e.g. there is no such file
    {
        printf("Can't open %s\n", argv[1]);
        return 1;
    }

    // (on Mac and Linux "r" and "rb" do the same, but on Windows "r" and "w" would change the line endings)
    // Careful: "wb" empties the destination if it exists already, so never use the same file twice
    FILE *dest = fopen(argv[2], "wb");
    if (dest == NULL)
    {
        printf("Can't create %s\n", argv[2]);
        fclose(src);
        return 1;
    }

    // Now we want to copy this file to the destination byte by byte

    // Now we don't have a datatype called byte, but we can use typedef to make our own(see above)

    BYTE b;

    // fread returns how many it could read, so 0 means that we are at the end of the file
    // while I can read 1 byte at a time,
    while (fread(&b, sizeof(b), 1, src) != 0)
    {
        // write that byte to the file
        fwrite(&b, sizeof(b), 1, dest);
    }

    fclose(dest);
    fclose(src);

    // One byte at a time is correct, but slow. With a bigger buffer(an array) it's much faster:
    /*
    BYTE buffer[4096];
    size_t n; // how many bytes we actually got, the last piece is usually smaller
    while ((n = fread(buffer, 1, sizeof(buffer), src)) != 0)
    {
        fwrite(buffer, 1, n, dest);
    }

    Copying 100 MB on my Mac: 4.9 seconds with 1 byte, 0.09 seconds with 4096 bytes
    */

    // Now if we say want to copy "phonebook.csv" to a new file, say named "mycopy.csv", we can do it as follows:

    /*

    make cp
    ./cp "phonebook.csv" "mycopy.csv"

    And now if we navigate to "mycopy.csv"
    code mycopy.csv

    We will see the same contents as we would in the "phonebook.csv"

    To be sure: diff phonebook.csv mycopy.csv (prints nothing if they are the same)

    */
}
