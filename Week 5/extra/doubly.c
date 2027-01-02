// Algorithm:
/*

A doubly linked list: every node also knows the node BEFORE it.

NULL <- 1 <-> 2 <-> 3 -> NULL
        ^           ^
      first        last

What we get for the second pointer:

- we can walk in both directions
- if we have a pointer to a node, we can remove it in O(1). In a singly linked list we'd first have to look for the node before it
- together with a pointer to the last node, appending is O(1) as well

What it costs: 8 more bytes per node, and up to 4 pointers have to change when we insert something in the middle

A music player is a typical example: next song, previous song, remove this song from the playlist

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#array-or-list

*/

#include <stdio.h>
#include <stdlib.h>

typedef struct node
{
    int number;
    struct node *previous;
    struct node *next;
} node;

typedef struct
{
    node *first;
    node *last;
} list;

node *append(list *l, int number);
void delete(list *l, node *n);
void print(list *l);
void print_backwards(list *l);

int main(void)
{
    list numbers = {.first = NULL, .last = NULL};

    append(&numbers, 1);
    node *two = append(&numbers, 2);
    append(&numbers, 3);
    print(&numbers);
    print_backwards(&numbers);

    delete(&numbers, two); // no searching, we already know where it is
    print(&numbers);

    while (numbers.first != NULL)
    {
        delete(&numbers, numbers.first);
    }
}

// Returns the new node, or NULL if there's no memory left
node *append(list *l, int number)
{
    node *n = malloc(sizeof(node));
    if (n == NULL)
    {
        return NULL;
    }
    n->number = number;
    n->previous = l->last;
    n->next = NULL;

    if (l->last == NULL)
    {
        l->first = n; // the list was empty
    }
    else
    {
        l->last->next = n;
    }
    l->last = n;
    return n;
}

// The neighbours of n become neighbours of each other. If there's no neighbour, then first or last has to change
void delete(list *l, node *n)
{
    if (n->previous == NULL)
    {
        l->first = n->next;
    }
    else
    {
        n->previous->next = n->next;
    }

    if (n->next == NULL)
    {
        l->last = n->previous;
    }
    else
    {
        n->next->previous = n->previous;
    }
    free(n);
}

void print(list *l)
{
    for (node *n = l->first; n != NULL; n = n->next)
    {
        printf("%i ", n->number);
    }
    printf("\n");
}

void print_backwards(list *l)
{
    for (node *n = l->last; n != NULL; n = n->previous)
    {
        printf("%i ", n->number);
    }
    printf("\n");
}

/*
Output:
1 2 3
3 2 1
1 3
*/
