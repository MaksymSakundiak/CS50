// make hello2 is a command that compiles the file hello2.c, but make itself is not a compiler

// A compiler we use is called cland (c-language)
// The command using clang would be: clang hello2.c, but in this case to run this .exe we would have to type in:

// ./a.out (Assembler output) instead of ./hello2

#include <stdio.h>
#include <cs50.h>

int main(void)
{

    string name = get_string("What's your name? ");
    printf("Hello, %s", name);
}

// But now if we run clang hello2 - we would get an error due to undeclared get_string funciton
// To fix that, we instead have to type: clang hello2 -lcs50 to specify that we need to incldue cs50 library so that
// the compiler can search for get_string function there.

// Command-line arguments - are simply arguments we pass on the commands that we run in the terminal, such as
// make, code, sudo, grep, cd, sort.....
// so hello2 and -lcs50 are 2 args to clang

// We can also use: -o _anyname_ to rename the default ./a.out so that we can refer to the compiled .exe as we want instead of ./a.out

// e.g clang -o hello hello2.c -lcs50
// -> ./hello (instead of ./a.out) [-o _anyname_ can be found in the official documentation along side the other contract/function description].
// make command is automated to do the same thing as clang -o hello2 hello2.c -lcs50

//
// COMPILING: (4 steps)
/*

1. Preprocessing:

Consider this program:

#include <stdio.h>

void meow(void);

int main(void) {
    for (int i = 0; i < 3; i++) {
        meow();
    }
}

void meow(void) {
    printf("meow\n");
}

Prototype of meow here is essential as to notify(promise) that such a function is coming,
as well as the printf and funcions like get_string/char/int are prefollowed by #include <stdio.h> and #include <cs50.h> which the compiler
will go into and search for the prototypes of them and replace them in the actual .c file:
e.g
get_string -> string get_strig(string prompt);
printf -> int printf(string format, ...); [... more args are possible];

2. Compiling:

Consider:

string get_string(string prompt);
int printf(string format, ...);

int main(void)
{
    string name = get_string("What's your name? ");
    printf("Hello, %s\n", name);
}

Now on the second step of compilation, the compiler will take this preprocessed code and turn it into the ASSEMBLY Code
Which looks approximately like this (a lower level type of output):

...
main:                   # @main
    .cfi_stratproc
# BB#0:
    pushq %rbp
.Ltmp0:
...

3. Assembling

This a process of converting the Assembler code into the 0s and 1s

...
010101010
101010100
000111011
101010011
...

4. Linking

So by this point, hello2.c has been compiled/converted into 0s and 1s and now the compiler will take the code from
hello2.c        cs50.c(already compiled) "stdio.c"(already compiled, not actually called stdio.c "white lie").

And combine all 3 of them into 1 bigger block of 0s and 1s that we can execute.

Generally, the world treats all these 4 steps as a process of compiling.


*/

//
// Decompiling(Reverse Engineering)
/*
It is pretty hard and time consumig to reverse engineer a software from the given binary code, which could be probably faster done by simply creating a software rather than reverse
engineering it.
The thigns like for/while loops can't be really differentiated in the binary code since they are functionally equivalent, do the same thing.
So it is hard and sometimes impossible to perfectly reverse engineer a software from the binary code.

For websites, the source code is available straight up(not compiled right away), languages like JavaScript have that.

*/

// SPACE in MEMORY ALLOCATION OF DATA TYPES

/*
bool - 1 byte (8 bits, though 1 is enough, but it turns out that using 1 byte is more efficient)
int - 4 bytes
long - 8 bytes
float - 4 bytes
double - 8 bytes
char - 1 byte
string - ? bytes (depends on the lenght)

Technically it depends on what system you're using, but we can assume these values.
*/
