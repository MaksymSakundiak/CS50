// Algorithm:
/*

The stack from ADT.c: Last In First Out, like the pile of clothes. But this one is a linked list, so it's never full.

push is nothing but PREPENDING a node, and pop removes the FIRST node. We never have to walk through the list:

top -> jeans -> sweater -> t-shirt -> NULL

Running time: push and pop are both O(1)

push and pop have to change the variable top of main. That's why they get its address, just like swap(&x, &y) in Week 4.
top is a pointer already, so its address is a pointer to a pointer: node **

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#stacks

*/

#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct node
{
    const char *item;
    struct node *next;
} node;

bool push(node **top, const char *item);
const char *pop(node **top);

int main(void)
{
    node *top = NULL; // an empty stack

    push(&top, "t-shirt");
    push(&top, "sweater");
    push(&top, "jeans");

    while (top != NULL)
    {
        printf("%s\n", pop(&top));
    }
}

// Returns false if there's no memory left
bool push(node **top, const char *item)
{
    node *n = malloc(sizeof(node));
    if (n == NULL)
    {
        return false;
    }
    n->item = item;
    n->next = *top;
    *top = n;
    return true;
}

// Takes the top one away and returns it, or NULL if the stack is empty
const char *pop(node **top)
{
    if (*top == NULL)
    {
        return NULL;
    }
    node *n = *top;
    const char *item = n->item; // take out everything we need BEFORE we free the node
    *top = n->next;
    free(n);
    return item;
}

/*
Output:
jeans
sweater
t-shirt
*/
