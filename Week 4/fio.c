/*
File I/O

File - is just a bunch of bytes that are stored on a disk(which could be the harddrive or SSD).
as opposed to that, RAM is volatile, that is if say the power cuts off or the battery dies, then we lose all the contents stored in it.

Some of the useful functions that come with C(in stdio.h), that allow us to perform different operations involving files, that is:

fopen - open a file, returns a FILE * (or NULL if that didn't work)
fclose - close a file
fprintf - print text to a file(like printf)
fscanf - read text FROM a file(like scanf)
fread - read bytes from a file into an array(buffer)
fwrite - write bytes from an array(buffer) to a file
fseek - moves a file position indicator(cursor) to
        a specific byte location inside that open file stream.

How to open it, the 2nd argument of fopen:

"r" - read, the file has to exist already, otherwise we get NULL
"w" - write, creates the file, or EMPTIES it if it exists already
"a" - append, creates the file, or adds to the end of it
"rb", "wb", "ab" - the same for binary files (pictures, sound, ...)

(see phonebook.c for text, and cp.c for bytes)
*/
