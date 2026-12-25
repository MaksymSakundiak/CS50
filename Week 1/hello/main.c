// Check official documentation
// can use manual.cs50.io for simplified documentation
// can also use CS50's library for return values from user input
// that can be found here: manual.cs50.io/#cs50.h

/*
Terminology:

GUI - Graphical User Interface - the things we see visually in a software (windows, buttons, menus), e.g. VS Code's editor
CLI - Command-Line Interface - typing commands into a terminal instead of clicking.

*/

// make main - compiles the file matching the name main, which is main.c in this folder, into machine code.
//             (make is a build tool: it runs the compiler, clang, for us)
// ./main    - runs the compiled program "main" (on Linux/macOS executables have no .exe extension)
// Edit the .c file? Run make again, otherwise ./main still runs the old version!

// header files: libraries
// e.g. stdio.h - standard input/output
// is where the printf function is declared
// #include pastes the header in before compiling, so the compiler knows printf exists

#include <stdio.h>

int main(void)
{
    printf("Hello World!\n");
    // printf - where f stands for formatted output (it understands placeholders like %s, %i)
}

/*

Escape sequences:

\n - newline: moves the cursor down to the start of the next line
\r - carriage return: moves the cursor back to the START of the current line
     (anything printed next overwrites what was there)
\t - tab
\" - escape to display "
\' - escape to display '
\\ - escape to display \
%% - (printf only) displays a literal %

*/

// To get a string from a user input (using CS50's library)

// See example1.c for this: string answer = get_string("What is your name? ");
