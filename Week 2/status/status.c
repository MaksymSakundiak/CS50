#include <stdio.h>
#include <cs50.h>
int main(int argc, string argv[])
{

    if (argc != 2)
    {
        printf("Missing command-line argument\n");
        return 1;
    }
    else
    {
        printf("Hello, %s\n", argv[1]);
        return 0;
    }
}

// Use the command: echo $? to find out what was the return value.

/*
$ ./status
Missing command-line argument
$ echo $?
1

Without the \n at the end, the Mac's terminal(zsh) would show: Missing command-line argument%
The % is not part of our output, it's zsh telling us that the last line didn't end with \n
*/

// Cryptography:

/*
More on that next week, the Caesar cipher was among the initial ones, it is based on simply shifting the letters of the alphabet by a key to encrypt the message.
To decrypt it, shift them back by the same key.
*/
