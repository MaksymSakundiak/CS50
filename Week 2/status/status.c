#include <stdio.h>
#include <cs50.h>
int main(int argc, string argv[])
{

    if (argc != 2)
    {
        printf("Missing command-line argument");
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
Missing command-line argument%
$ echo $?
1
*/

// Cryptography:

/*
More on that next week, the Ceasar cipher was among the initial ones, it is based as simply shifting alphabet letters to decrypt the message.
*/
