// Algorithm:
/*

Another way to deal with collisions in a hash table, without any linked lists: LINEAR PROBING.
Everything is stored in the array itself. If a place is taken, we try the next one, and the one after that, ...
(and after the last one we continue at 0)

number % 11:    15 -> 4,   26 -> 4 (taken, so 5),   37 -> 4 (taken, 5 taken, so 6)

Searching works in the same way: start at number % CAPACITY and go on until we find the number, or an EMPTY place.
An empty place means that we can stop. If the number were in the table, we would have put it here.

That's why deleting is tricky: if we make the place of 26 empty, nobody finds 37 any more! So we mark it as DELETED:
a search goes on there, but a new number may use it.

Running times: O(1) on average as long as there are enough empty places. When the table is nearly full, the numbers form
long blocks (clusters), and it gets slow: O(n). That's why it should grow when it's about 70% full.
All numbers are next to each other in memory, and that's why it's often faster than chaining (hashmap.c) in practice.

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#probing

*/

#include <stdbool.h>
#include <stdio.h>

#define CAPACITY 11

// An enum is a type with a few values that have names. Behind them there are just the numbers 0, 1 and 2
typedef enum
{
    EMPTY,
    USED,
    DELETED
} state;

typedef struct
{
    int number;
    state state;
} place;

bool insert(place table[], int number);
int find(place table[], int number);
bool delete(place table[], int number);
void print(place table[]);

int main(void)
{
    place table[CAPACITY] = {0}; // everything is 0, so all places are EMPTY

    int numbers[] = {15, 26, 37, 8, 5};
    for (int i = 0; i < 5; i++)
    {
        insert(table, numbers[i]);
    }
    print(table);

    delete(table, 26);
    print(table);
    printf("37 is at index %i\n", find(table, 37)); // we still find it, because place 5 isn't EMPTY but DELETED

    insert(table, 48); // 48 % 11 is 4 as well, and it gets the place that 26 had
    print(table);
}

// Returns the index of the number, or -1 if it's not in the table
int find(place table[], int number)
{
    for (int i = 0; i < CAPACITY; i++)
    {
        int p = (number % CAPACITY + i) % CAPACITY;
        if (table[p].state == EMPTY)
        {
            return -1;
        }
        if (table[p].state == USED && table[p].number == number)
        {
            return p;
        }
    }
    return -1; // we've seen all places
}

// Returns false if the table is full. (The numbers shouldn't be negative, because then % gives a negative result)
bool insert(place table[], int number)
{
    if (find(table, number) != -1)
    {
        return true; // it's already here
    }
    for (int i = 0; i < CAPACITY; i++)
    {
        int p = (number % CAPACITY + i) % CAPACITY;
        if (table[p].state != USED)
        {
            table[p].number = number;
            table[p].state = USED;
            return true;
        }
    }
    return false;
}

bool delete(place table[], int number)
{
    int p = find(table, number);
    if (p == -1)
    {
        return false;
    }
    table[p].state = DELETED;
    return true;
}

void print(place table[])
{
    for (int i = 0; i < CAPACITY; i++)
    {
        if (table[i].state == USED)
        {
            printf("%3i", table[i].number);
        }
        else
        {
            printf("%3s", table[i].state == EMPTY ? "." : "x");
        }
    }
    printf("\n");
}

/*
Output:
  .  .  .  . 15 26 37  5  8  .  .
  .  .  .  . 15  x 37  5  8  .  .
37 is at index 6
  .  .  .  . 15 48 37  5  8  .  .
*/
