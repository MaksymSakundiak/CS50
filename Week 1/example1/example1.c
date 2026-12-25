// Linux - a descendant of UNIX, it is highly popular in the programming world
// it's highly performant, can operate quickly, and doesn't use as much graphics.

/*

There are also many more commands:

-cd     change directory (cd .. = go up one folder, cd alone = go home)
-cp     copy a file (cp -r to copy a folder)
-ls     lists the files in the current folder
-mkdir  creates a new directory (folder)
-rmdir  removes an (empty) directory
-rm     removes a file (rm -r removes a folder and everything inside; there is no trash can!)
-mv     moves OR renames a file (mv old.c new.c renames, mv file.c folder/ moves)
-pwd    prints the working directory (where am I?)
-clear  clears the terminal screen (or Ctrl + L)

Useful keys: Tab autocompletes names, Up arrow repeats previous commands, Ctrl + C stops a running program.

*/

#include <cs50.h>
#include <stdio.h>

int main(void)
{
    // get_string returns what the user typed; we store it in a variable of type string
    string answer = get_string("What is your name? ");
    // %s is a placeholder: it is replaced by the next argument (answer)
    printf("Hello %s\n", answer);
}
