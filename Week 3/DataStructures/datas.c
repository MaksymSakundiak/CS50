#include <stdio.h>
#include <cs50.h>
#include <string.h>

// There's no mechanism so far for us to store an int and a str, a str and a str,.... together
// But that would be of a great benefit as we saw in the previous example with names and numbers
// It would be nice if we could write person people[2];
// Creating an array of people inside of which there're gonna be a bunch of people stored back to back to back, and each person
// will have its own fields (like every person will have name, phone number)

// So far we can do this:

/*
string name;
string number;

then
string name1;
string number1;

That gets tedious and is easy to mix up, thus comes the need for data structures

Syntax:

typedef struct
{

_type_ __fieldname1;
_type_ __fieldname2;
...
} _structname_;

e.g.
typedef struct
{
    string name;
    string number;
} person;

To access a field of a struct we use a dot .

Syntax:

_variablename_._fieldname_

people[0].name // accessing the first element's name field of the array named people of the type person.

*/

// We define the structure outside main(globally) so we may use it in all the functions below it in this file.
// Other files don't see it automatically: for that, put the typedef into a header file, say person.h, and write #include "person.h" in every file that needs it
// (that's how cs50.h gives us string)
typedef struct
{
    string name;
    string number;
} person;

int main(void)
{
    person people[3]; // so we created an array named people of the type person, inside of which we left a space for 3 persons(who all have a name and a phone number)

    // How to initialize it?
    // Hard coding: (same can be done by say requesting data from the users first)

    people[0].name = "Kelly";
    people[0].number = "+1-436-737-2377";

    people[1].name = "Bro";
    people[1].number = "+1-223-735-8542";

    people[2].name = "John";
    people[2].number = "+1-753-832-9731";

    string name = get_string("What's the name? ");

    for (int i = 0; i < 3; i++)
    {
        if (strcmp(people[i].name, name) == 0)
        {
            printf("The number is: %s\n", people[i].number);
            return 0;
        }
    }
    printf("Not found\n");
    return 1;
}

// This touches upon the topic of Encapsulation, so that is we created a data structure to sort of hold together the two related fields
// that are both relevant to the person, and now in our people[] array we have each element being that person and each person has its own name and a phone number
