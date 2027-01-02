/*
Structs:

struct - a keyword used to create a structure ourselves
. - access the field of a struct
* - dereference a pointer, dereference an address, go into a struct

-> - is used to access a field(member) of a struct/union through a pointer,
that is we can define a pointer to a struct and access fields of that struct using that pointer by writing:

p->_name-of-the-field_       which is the same as (*p)._name-of-the-field_

*/

#include <cs50.h>
#include <stdio.h>
#include <stdlib.h> // for malloc and free. I forgot it at first, and then it doesn't compile

// Must include node here as well
typedef struct node
{
    int number;
    // pointer to the next one, syntax is as follows must be written
    // due to compiler reading top to bottom line by line,
    // thus we need to define node, before using it to define a pointer to a node
    struct node *next;
} node;

int main(void)
{
    // Linked list is simply going to be an address to the first node in the list and
    // each node holds its own value (the number) and the address of the next one, so that the last one will hold its
    // value and the NULL address to indicate that it is the end of the linked list

    // list is a pointer to a node
    node *list = NULL;

    for (int i = 0; i < 3; i++)
    {
        // We want to create 1 new node, store a value in it and point the list at that node
        node *tmp = malloc(sizeof(node));
        if (tmp == NULL)
        {
            return 1; // (the nodes we already have should be freed here as well, see linkedl.c)
        }
        // (*tmp).number = get_int("n: "); // *tmp.number would be wrong, because we need to dereference tmp and THEN go inside of it
        // (*tmp).next = NULL;

        // Or simply:

        tmp->number = get_int("n: ");
        tmp->next = NULL;

        // Prepend a node to the list (insert at the beginning)

        // The step-by-step visuals of how the pointers change: https://maksymsakundiak.github.io/CS50/Week5git/#prepend
        // The order matters! With list = tmp; first, nothing would point to the old nodes any more and we'd lose them
        tmp->next = list;
        list = tmp;

        // The thing is that we prepend and not just append, which is quite crucial as we'll see:
        // the numbers come out in the reversed order, the last one first

        // (We print inside of the loop, so that we can watch the list grow)
        node *ptr = list;

        while (ptr != NULL)
        {
            printf("%i ", ptr->number);
            ptr = ptr->next;
        }
        printf("\n");

        /*
        Or using a for loop:

        for (node *ptr = list; ptr != NULL; ptr = ptr->next)
        {
            printf("%i ", ptr->number);
        }

        Now this approach to arrays does take up more space, but we are trying to solve an issue of DYNAMISM, we would like
        our array to be more dynamic, so that we can update values in it and add values to it on a go, and with that the trade off is the memory needed.

        Insertion at the BEGINNING of the list is O(1), we simply update the values of a couple of variables which takes constant amount of work.
        (Insertion at the end or in the right place is O(n), because we have to walk there first)

        Deletion, Search, and Traversal are O(n), in the worst case the element we search for is at the end of the list
        Binary search isn't possible, even if the list is sorted: there's no list[i], we can't jump to the middle

        */
    }

    // Now how do we traverse this linked list?
    /*
    We create a pointer, and point it to whatever list points to (first of the list),
    then we access the number in the first node, and after that we point our pointer to the next element
    (whatever the first element points to), and so on until we reach the NULL pointer


    Now that list happens to be unordered and we always prepend a new node no matter the value (number field) it has.
    But we would like to be able to create that linked list in the sorted order initially, no matter in what order the user decides to type the input values in
    So we need to deal with basically 4 cases:

    1. The list is empty: the new node is the whole list
    2. Prepend to an existing list
    3. Append to an existing list
    4. Insert in the MIDDLE of the existing nodes

    (linkedl.c does exactly that)

    */

    // At the end we give every single node back. We have to remember the next one BEFORE we free the node,
    // because after free(ptr) we are not allowed to look at ptr->next any more
    node *ptr = list;
    while (ptr != NULL)
    {
        node *next = ptr->next;
        free(ptr);
        ptr = next;
    }
}

/*
Output:
n: 1
1
n: 2
2 1
n: 3
3 2 1
*/
