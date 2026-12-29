// What does actually the main function mean?
#include <stdio.h>
#include <cs50.h>

// Firstly, main is a special function that will run first autiomatically after we compile and run the program.
// (void) just means that any program we wrote does not take command line arguments, as opposed to make, sort, mv, ....

/*
int main(void)
{

}
*/

// There's another supportive syntax:
/*
int main(int argc, string argv[])
{

}
*/

// So we can write programs that do take in command line arguments

int main(int argc, string argv[])
{
    printf("Hello, %s\n", argv[0]);
}

/*
$ ./main Max
Hello, Max
$ ./main
Hello, (null)
*/

// argv[0] is always going to be the name of the program, here argv[0] = ./main
// argc is the count of the arguments.

// RETURN TYPE:
// int as the return value of main will indicate the exit status of the program

// returnign 0 usually means success, but we can choose and asign different error types for other integers like 1, 2, 3, 4 and so on.
