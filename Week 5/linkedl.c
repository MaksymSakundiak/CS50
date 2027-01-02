#include <cs50.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct node
{
    int number;
    struct node *next;
} node;

void free_list(node *list);

int main(void)
{
    node *list = NULL;

    /*
    The numbers can be typed in any order, but the list is always sorted. There are 4 cases:

    1. The list is empty
    2. The number belongs at the beginning (prepend)
    3. The number belongs at the end (append)
    4. The number belongs in the MIDDLE of the existing nodes

    Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#sorted
    */
    for (int i = 0; i < 4; i++) // is the number of nodes, can be parameterized later
    {
        node *p = malloc(sizeof(node));
        if (p == NULL)
        {
            free_list(list); // give back the nodes that we already have
            return 1;
        }

        p->number = get_int("number: ");
        // Don't really have to, but a good habit in general to assign NULL at first
        p->next = NULL;

        // 1. Scenario
        if (list == NULL)
        {
            list = p;
        }

        // In the beginning of the list:
        else if (p->number < list->number)
        {
            p->next = list;
            list = p;
        }

        // The node belongs somewhere later
        else
        {
            // Iterate through the list:
            for (node *pt = list; pt != NULL; pt = pt->next)
            {
                // if it belongs at the end of the list:
                if (pt->next == NULL)
                {
                    pt->next = p;
                    break;
                }
                // if it belongs between pt and the one after it:
                // (we always look one node AHEAD, because there's no way back to the one before)
                else if (p->number < pt->next->number)
                {
                    p->next = pt->next;
                    pt->next = p;
                    break;
                }
            }
        }
    }

    for (node *pt = list; pt != NULL; pt = pt->next)
    {
        printf("%i ", pt->number);
    }
    printf("\n");

    free_list(list);

    /*
    Inserting one number is O(n), because we may have to walk to the end of the list first.
    For all n numbers together that's O(n^2), it's basically insertion sort from Week 3
    */
}

// Frees all nodes one after the other. Remember the next one first, because the node is gone after free
void free_list(node *list)
{
    while (list != NULL)
    {
        node *next = list->next;
        free(list);
        list = next;
    }
}

/*
Output:
number: 3
number: 1
number: 4
number: 2
1 2 3 4
*/
