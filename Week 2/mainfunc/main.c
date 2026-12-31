// What does the main function actually mean?
#include <stdio.h>
#include <cs50.h>

// Firstly, main is a special function that will run first automatically when we run the program.
// (void) just means that the programs we wrote so far do not take command-line arguments, as opposed to make, sort, mv, ....

/*
int main(void)
{

}
*/

// There's another supported syntax:
/*
int main(int argc, string argv[])
{

}
*/

// So we can write programs that do take in command line arguments

int main(int argc, string argv[])
{
    printf("Hello, %s\n", argv[1]);
}

/*
$ ./main Max
Hello, Max
$ ./main
Hello, (null)
*/

// argv[0] is always going to be the name of the program, here argv[0] = ./main, so our arguments start at argv[1]
// argc is the count of the arguments, including the name of the program: ./main Max -> argc is 2

// (null) means that there is no argv[1]. It's better to check argc first (see status.c)

// RETURN TYPE:
// int as the return value of main will indicate the exit status of the program

// returning 0 means success, and we can choose and assign different error types for other integers like 1, 2, 3, 4 and so on.
